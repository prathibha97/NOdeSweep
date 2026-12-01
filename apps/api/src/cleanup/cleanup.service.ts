import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as fs from 'fs/promises';
import * as path from 'path';
import { Repository } from 'typeorm';
import { FileSystemService } from '../scanner/file-system.service';
import { CreateCleanupJobDto } from './dto/cleanup.dto';
import { CleanupJob } from './entities/cleanup-job.entity';
import { CleanupResult } from './entities/cleanup-result.entity';

@Injectable()
export class CleanupService {
  private readonly files = new FileSystemService();

  constructor(
    @InjectRepository(CleanupJob) private jobs: Repository<CleanupJob>,
    @InjectRepository(CleanupResult) private results: Repository<CleanupResult>,
  ) {}

  async createCleanupJob(dto: CreateCleanupJobDto): Promise<CleanupJob> {
    for (const target of dto.targetPaths) {
      if (!path.isAbsolute(target) || target.includes(',')) {
        throw new BadRequestException(
          'Targets must be absolute paths without commas',
        );
      }
      if (['all', 'specific'].includes(dto.strategy)) {
        await this.validateTarget(target);
      }
    }
    return this.jobs.save(
      this.jobs.create({
        ...dto,
        dryRun: dto.dryRun ?? true,
        status: 'pending',
      }),
    );
  }

  findAll(): Promise<CleanupJob[]> {
    return this.jobs.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<CleanupJob> {
    const job = await this.jobs.findOne({
      where: { id },
      relations: ['results'],
    });
    if (!job)
      throw new NotFoundException(`Cleanup job with ID ${id} not found`);
    return job;
  }

  private async validateTarget(target: string): Promise<void> {
    const normalized = path.resolve(target);
    if (path.basename(normalized) !== 'node_modules') {
      throw new BadRequestException(
        'Cleanup targets must be node_modules directories',
      );
    }
    const stats = await fs.lstat(normalized);
    if (
      !stats.isDirectory() ||
      stats.isSymbolicLink() ||
      (await fs.realpath(normalized)) !== normalized
    ) {
      throw new BadRequestException(
        'Cleanup targets must be real directories without symlink ancestors',
      );
    }
  }

  async executeCleanupJob(id: string): Promise<CleanupJob> {
    const job = await this.jobs.findOne({ where: { id } });
    if (!job)
      throw new NotFoundException(`Cleanup job with ID ${id} not found`);
    if (job.status !== 'pending')
      throw new BadRequestException('Job has already started');
    job.status = 'active';
    await this.jobs.save(job);
    try {
      const targets = new Set<string>();
      for (const base of job.targetPaths) {
        const resolved = path.resolve(base);
        if (
          ['all', 'specific'].includes(job.strategy) ||
          path.basename(resolved) === 'node_modules'
        ) {
          targets.add(resolved);
        } else {
          // Reject missing roots instead of reporting a successful empty cleanup.
          const stats = await fs.lstat(resolved);
          if (!stats.isDirectory() || stats.isSymbolicLink())
            throw new Error('Invalid cleanup root');
          for (const target of await this.files.findNodeModulesFolders(
            resolved,
            ['.git'],
          ))
            targets.add(target);
        }
      }
      let failed = false;
      job.spaceReclaimed = 0;
      for (const target of targets) {
        const result = this.results.create({
          path: target,
          cleanupJob: job,
          success: false,
          sizeReclaimed: 0,
        });
        try {
          await this.validateTarget(target);
          const stats = await fs.stat(target);
          if (job.strategy === 'older-than') {
            if (!job.olderThanDays || job.olderThanDays < 1)
              throw new Error('olderThanDays must be positive');
            if (stats.mtimeMs >= Date.now() - job.olderThanDays * 86400000)
              continue;
          }
          if (job.strategy === 'unused') {
            let days = 30;
            try {
              const manifest = await fs.stat(
                path.join(path.dirname(target), 'package.json'),
              );
              if (manifest.mtimeMs > stats.atimeMs) continue;
            } catch {
              days = 15;
            }
            if (stats.atimeMs >= Date.now() - days * 86400000) continue;
          }
          const size = await this.files.getDirectorySize(target);
          // Validate again immediately before mutation.
          await this.validateTarget(target);
          if (!job.dryRun)
            await fs.rm(target, { recursive: true, force: false });
          result.sizeReclaimed = size;
          result.success = true;
          job.spaceReclaimed += size;
        } catch (error) {
          result.error = error.message;
          failed = true;
        }
        await this.results.save(result);
      }
      job.status = failed ? 'failed' : 'completed';
      if (failed)
        job.error = 'One or more cleanup targets failed; inspect results';
    } catch (error) {
      job.status = 'failed';
      job.error = error.message;
    }
    job.completedAt = new Date();
    return this.jobs.save(job);
  }
}
