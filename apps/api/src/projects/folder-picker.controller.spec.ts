import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { FolderPickerService } from './folder-picker.service';

describe('Folder picker HTTP boundary', () => {
  let app: INestApplication;
  const pick = jest.fn();
  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [ProjectsController],
      providers: [
        { provide: ProjectsService, useValue: {} },
        { provide: FolderPickerService, useValue: { pick } },
      ],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });
  afterAll(async () => {
    await app.close();
  });
  beforeEach(() => pick.mockReset());

  it('returns a selected folder to the local web app', async () => {
    pick.mockResolvedValue({ path: '/Users/test/Developer' });
    await request(app.getHttpServer())
      .post('/projects/pick-folder')
      .set('Origin', 'http://127.0.0.1:3000')
      .expect(200, { path: '/Users/test/Developer' });
  });

  it('rejects a remote website without opening a native dialog', async () => {
    await request(app.getHttpServer())
      .post('/projects/pick-folder')
      .set('Origin', 'https://example.com')
      .expect(403);
    expect(pick).not.toHaveBeenCalled();
  });

  it('returns cancellation without reporting an error', async () => {
    pick.mockResolvedValue({ path: null });
    await request(app.getHttpServer())
      .post('/projects/pick-folder')
      .expect(200, { path: null });
  });
});
