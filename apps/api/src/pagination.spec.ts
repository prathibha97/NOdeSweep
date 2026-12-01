import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { DataSource } from 'typeorm';
import * as request from 'supertest';
import { AppModule } from './app.module';
import { Project } from './projects/entities/project.entity';
import { ScanJob } from './scanner/entities/scan-job.entity';
import { CleanupJob } from './cleanup/entities/cleanup-job.entity';

describe('Paginated API', () => {
  let app: INestApplication;
  beforeAll(async () => {
    process.env.DATABASE_FILE = ':memory:';
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();
    const db = app.get(DataSource);
    await db
      .getRepository(Project)
      .save(
        Array.from({ length: 24 }, (_, i) => ({
          name: `project-${String(i).padStart(2, '0')}`,
          path: `/fixture/${i}`,
          active: i < 23,
          nodeModulesSize: i * 100,
        })),
      );
    await db
      .getRepository(ScanJob)
      .save(
        Array.from({ length: 14 }, (_, i) => ({
          basePaths: [`/fixture/${i}`],
          status: i % 2 ? ('failed' as const) : ('completed' as const),
          createdAt: new Date(Date.UTC(2026, 0, 1, 0, i)),
        })),
      );
    await db
      .getRepository(CleanupJob)
      .save(
        Array.from({ length: 7 }, (_, i) => ({
          strategy: 'specific' as const,
          targetPaths: [`/fixture/${i}/node_modules`],
          dryRun: true,
          status: i % 2 ? ('failed' as const) : ('completed' as const),
          createdAt: new Date(Date.UTC(2026, 0, 1, 1, i)),
        })),
      );
  });
  afterAll(async () => {
    await app.close();
  });
  it('pages the sorted project query and preserves filtered totals', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/projects/page?page=2&pageSize=5&sort=name')
      .expect(200);
    expect(body).toMatchObject({
      total: 23,
      page: 2,
      pageSize: 5,
      totalPages: 5,
      summary: { storage: 25300, unscanned: 23, largest: 2200 },
    });
    expect(body.items.map((p) => p.name)).toEqual([
      'project-05',
      'project-06',
      'project-07',
      'project-08',
      'project-09',
    ]);
    const filtered = await request(app.getHttpServer())
      .get('/projects/page?page=999&pageSize=5&search=project-2')
      .expect(200);
    expect(filtered.body).toMatchObject({ total: 3, page: 1, totalPages: 1 });
    expect(filtered.body.items).toHaveLength(3);
  });
  it('clamps stale pages and rejects invalid pagination', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/projects/page?page=999&pageSize=5')
      .expect(200);
    expect(body.page).toBe(5);
    expect(body.items).toHaveLength(3);
    for (const query of ['page=0', 'pageSize=101', 'sort=unknown', 'page=1.5'])
      await request(app.getHttpServer())
        .get(`/projects/page?${query}`)
        .expect(400);
  });
  it('paginates the combined job stream before hydrating results', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/activity?page=2&pageSize=5')
      .expect(200);
    expect(body).toMatchObject({ total: 21, page: 2, totalPages: 5 });
    expect(body.items).toHaveLength(5);
    expect(body.items.map((job) => job.kind)).toEqual([
      'cleanup',
      'cleanup',
      'scan',
      'scan',
      'scan',
    ]);
    const filtered = await request(app.getHttpServer())
      .get('/api/activity?kind=cleanup&status=failed')
      .expect(200);
    expect(filtered.body.total).toBe(3);
    expect(
      filtered.body.items.every(
        (job) => job.kind === 'cleanup' && job.status === 'failed',
      ),
    ).toBe(true);
    const empty = await request(app.getHttpServer())
      .get('/api/activity?status=active')
      .expect(200);
    expect(empty.body).toMatchObject({
      items: [],
      total: 0,
      page: 1,
      totalPages: 1,
    });
  });
  it('keeps dashboard totals global and recent jobs bounded', async () => {
    const { body } = await request(app.getHttpServer())
      .get('/api/dashboard')
      .expect(200);
    expect(body.totalProjects).toBe(23);
    expect(body.totalNodeModulesSize).toBe(25300);
    expect(body.recentScanJobs).toHaveLength(5);
    expect(body.recentCleanupJobs).toHaveLength(5);
    expect(body.spaceReclaimed).toBe(0);
  });
});
