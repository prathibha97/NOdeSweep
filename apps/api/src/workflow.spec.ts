import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { AppModule } from './app.module';
import { ProjectsService } from './projects/projects.service';
import { AnalysisService } from './analysis/analysis.service';
import { CleanupService } from './cleanup/cleanup.service';
import { ApiService } from './api/api.service';
import { FileSystemService } from './scanner/file-system.service';

describe('NodeSweep workflow', () => {
  let app: INestApplication;
  let root: string;
  let projectPath: string;
  let modules: string;
  beforeAll(async () => {
    process.env.DATABASE_FILE = ':memory:';
    root = await fs.realpath(
      await fs.mkdtemp(path.join(os.tmpdir(), 'nodesweep-test-')),
    );
    projectPath = path.join(root, 'project');
    modules = path.join(projectPath, 'node_modules');
    await fs.mkdir(path.join(modules, 'example'), { recursive: true });
    await fs.writeFile(
      path.join(projectPath, 'package.json'),
      JSON.stringify({ name: 'fixture', dependencies: { example: '^1.0.0' } }),
    );
    await fs.writeFile(
      path.join(modules, 'example', 'package.json'),
      '{"name":"example","version":"1.2.3"}',
    );
    await fs.writeFile(
      path.join(modules, 'example', 'index.js'),
      'module.exports = 1;',
    );
    await fs.writeFile(
      path.join(projectPath, 'index.js'),
      "require('example');",
    );
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });
  afterAll(async () => {
    await app?.close();
    await fs.rm(root, { recursive: true, force: true });
  });

  it('discovers idempotently, scans, analyzes, and clears stale sizes after cleanup', async () => {
    const projects = app.get(ProjectsService);
    const first = await projects.detectProjects(root);
    expect((await projects.detectProjects(root))[0].id).toBe(first[0].id);
    const scanned = await projects.scanProject(first[0].id);
    expect(scanned.scanResults[0].dependencies[0].name).toBe('example');
    expect(scanned.project.totalSize).toBe(
      await new FileSystemService().getDirectorySize(projectPath),
    );
    const analysis = await app.get(AnalysisService).analyzeProject(first[0].id);
    expect(analysis.heaviestDependencies[0].size).toBeGreaterThan(0);
    expect(analysis.unusedDependencies).toEqual([]);
    const cleanup = app.get(CleanupService);
    await expect(
      cleanup.createCleanupJob({
        strategy: 'all',
        targetPaths: [projectPath],
        dryRun: false,
      }),
    ).rejects.toThrow();
    const preview = await cleanup.createCleanupJob({
      strategy: 'specific',
      targetPaths: [modules],
    });
    expect(preview.dryRun).toBe(true);
    expect(
      (await cleanup.executeCleanupJob(preview.id)).spaceReclaimed,
    ).toBeGreaterThan(0);
    expect((await cleanup.findOne(preview.id)).results).toHaveLength(1);
    await fs.access(modules);
    expect((await app.get(ApiService).getDashboardStats()).spaceReclaimed).toBe(
      0,
    );
    const old = new Date(Date.now() - 60 * 86400000);
    await fs.utimes(modules, old, old);
    const deletion = await cleanup.createCleanupJob({
      strategy: 'older-than',
      olderThanDays: 30,
      targetPaths: [modules],
      dryRun: false,
    });
    const done = await cleanup.executeCleanupJob(deletion.id);
    expect(done.status).toBe('completed');
    expect(done.spaceReclaimed).toBeGreaterThan(0);
    await expect(fs.access(modules)).rejects.toThrow();
    await expect(cleanup.executeCleanupJob(deletion.id)).rejects.toThrow();
    const rescanned = await projects.scanProject(first[0].id);
    expect(rescanned.project.nodeModulesSize).toBe(0);
    expect(rescanned.project.hasPackageJson).toBe(true);
  });

  it('does not follow symlinks while measuring or deleting', async () => {
    const linked = path.join(root, 'linked');
    await fs.mkdir(linked);
    await fs.symlink(root, path.join(linked, 'cycle'));
    expect(await new FileSystemService().getDirectorySize(linked)).toBe(0);
    const target = path.join(linked, 'node_modules');
    await fs.symlink(projectPath, target);
    await expect(
      app.get(CleanupService).createCleanupJob({
        strategy: 'all',
        targetPaths: [target],
        dryRun: false,
      }),
    ).rejects.toThrow();
  });
});
