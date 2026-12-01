import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as os from 'os';
import { DataSource, In } from 'typeorm';
import { Project } from '../projects/entities/project.entity';
import { ScanJob } from '../scanner/entities/scan-job.entity';
import { CleanupJob } from '../cleanup/entities/cleanup-job.entity';
import { ActivityPageQuery } from '../common/pagination.dto';
import { AnalysisService } from '../analysis/analysis.service';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class ApiService {
  constructor(
    private projectsService: ProjectsService,
    private analysisService: AnalysisService,
    private dataSource: DataSource,
  ) {}

  async getDashboardStats() {
    const [totals, recovered, recentScanJobs, recentCleanupJobs, diskInfo] =
      await Promise.all([
        this.dataSource
          .getRepository(Project)
          .createQueryBuilder('p')
          .select('COUNT(*)', 'projects')
          .addSelect('COALESCE(SUM(p.nodeModulesSize), 0)', 'storage')
          .addSelect('COALESCE(SUM(p.dependencyCount), 0)', 'dependencies')
          .where('p.active = :active', { active: true })
          .getRawOne(),
        this.dataSource
          .getRepository(CleanupJob)
          .createQueryBuilder('j')
          .select('COALESCE(SUM(j.spaceReclaimed), 0)', 'size')
          .where('j.status = :status AND j.dryRun = :preview', {
            status: 'completed',
            preview: false,
          })
          .getRawOne(),
        this.dataSource
          .getRepository(ScanJob)
          .find({ take: 5, order: { createdAt: 'DESC', id: 'DESC' } }),
        this.dataSource
          .getRepository(CleanupJob)
          .find({ take: 5, order: { createdAt: 'DESC', id: 'DESC' } }),
        this.getSystemDiskInfo(),
      ]);
    const totalProjects = Number(totals.projects);
    const totalNodeModulesSize = Number(totals.storage);
    const totalDependencies = Number(totals.dependencies);
    const spaceReclaimed = Number(recovered.size);

    return {
      totalProjects,
      totalNodeModulesSize,
      totalDependencies,
      spaceReclaimed,
      recentScanJobs: recentScanJobs.slice(0, 5),
      recentCleanupJobs: recentCleanupJobs.slice(0, 5),
      diskInfo,
    };
  }

  async getActivity(options: ActivityPageQuery) {
    const kinds = options.kind === 'all' ? ['scan', 'cleanup'] : [options.kind];
    const parameters: string[] = [];
    const union = kinds
      .map((kind) => {
        const where = options.status === 'all' ? '' : ' WHERE status = ?';
        if (where) parameters.push(options.status);
        return `SELECT id, createdAt, '${kind}' AS kind FROM ${kind === 'scan' ? 'scan_job' : 'cleanup_job'}${where}`;
      })
      .join(' UNION ALL ');
    const [count] = await this.dataSource.query(
      `SELECT COUNT(*) AS total FROM (${union})`,
      parameters,
    );
    const total = Number(count.total);
    const totalPages = Math.max(1, Math.ceil(total / options.pageSize));
    const page = Math.min(options.page, totalPages);
    const rows: { id: string; kind: string }[] = await this.dataSource.query(
      `SELECT * FROM (${union}) ORDER BY createdAt DESC, kind ASC, id ASC LIMIT ? OFFSET ?`,
      [...parameters, options.pageSize, (page - 1) * options.pageSize],
    );
    const scanIds = rows
      .filter((row) => row.kind === 'scan')
      .map((row) => row.id);
    const cleanupIds = rows
      .filter((row) => row.kind === 'cleanup')
      .map((row) => row.id);
    const [scans, cleanups] = await Promise.all([
      scanIds.length
        ? this.dataSource.getRepository(ScanJob).findBy({ id: In(scanIds) })
        : [],
      cleanupIds.length
        ? this.dataSource
            .getRepository(CleanupJob)
            .findBy({ id: In(cleanupIds) })
        : [],
    ]);
    const jobs = new Map<string, unknown>([
      ...scans.map(
        (job) =>
          [
            `scan:${job.id}`,
            { ...job, kind: 'scan', paths: job.basePaths },
          ] as const,
      ),
      ...cleanups.map(
        (job) =>
          [
            `cleanup:${job.id}`,
            { ...job, kind: 'cleanup', paths: job.targetPaths },
          ] as const,
      ),
    ]);
    return {
      items: rows.map((row) => jobs.get(`${row.kind}:${row.id}`)),
      total,
      page,
      pageSize: options.pageSize,
      totalPages,
    };
  }

  async getSystemDiskInfo() {
    try {
      // This is a simplified approach - in a real app, we'd use a more robust
      // system-specific method for getting disk information

      // Get the system's home directory
      const homeDir = os.homedir();

      // Get disk information for the drive containing the home directory
      const stats = await fs.statfs(homeDir);

      // Calculate sizes in bytes
      const totalSize = stats.blocks * stats.bsize;
      const freeSize = stats.bfree * stats.bsize;
      const usedSize = totalSize - freeSize;

      return {
        totalSize,
        freeSize,
        usedSize,
        usedPercentage: (usedSize / totalSize) * 100,
        mountPoint: homeDir,
      };
    } catch (error) {
      return {
        totalSize: null,
        freeSize: null,
        usedSize: null,
        usedPercentage: null,
        mountPoint: os.homedir(),
        error: error.message,
      };
    }
  }

  async getTopHeaviestProjects() {
    const projects = await this.projectsService.findAll();

    // Sort by node_modules size
    return projects
      .sort((a, b) => Number(b.nodeModulesSize) - Number(a.nodeModulesSize))
      .slice(0, 10)
      .map((project) => ({
        id: project.id,
        name: project.name,
        path: project.path,
        nodeModulesSize: project.nodeModulesSize,
        dependencyCount: project.dependencyCount,
        lastScanDate: project.lastScanDate,
      }));
  }

  async getCommonDuplicatedDependencies() {
    // Get all analyses
    const analyses = await this.analysisService.getAllAnalyses();

    // Aggregate duplicated dependencies across all projects
    const duplicatedDeps: Record<
      string,
      {
        count: number;
        totalSize: number;
        projects: string[];
      }
    > = {};

    for (const analysis of analyses) {
      if (
        !analysis.duplicatedDependencies ||
        analysis.duplicatedDependencies.length === 0
      ) {
        continue;
      }

      for (const dep of analysis.duplicatedDependencies) {
        if (!duplicatedDeps[dep.name]) {
          duplicatedDeps[dep.name] = {
            count: 0,
            totalSize: 0,
            projects: [],
          };
        }

        duplicatedDeps[dep.name].count++;
        duplicatedDeps[dep.name].totalSize += dep.totalSize;
        duplicatedDeps[dep.name].projects.push(
          analysis.name || analysis.projectId,
        );
      }
    }

    // Convert to array and sort by count
    return Object.entries(duplicatedDeps)
      .map(([name, data]) => ({
        name,
        count: data.count,
        totalSize: data.totalSize,
        projects: data.projects,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }
}
