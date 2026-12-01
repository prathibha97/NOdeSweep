import {
  Body,
  ForbiddenException,
  HttpCode,
  Req,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  DefaultValuePipe,
  ParseBoolPipe,
} from '@nestjs/common';
import {
  CreateProjectDto,
  UpdateProjectDto,
  DetectProjectsDto,
} from './dto/project.dto';
import type { Request } from 'express';
import { ApiOperation, ApiOkResponse } from '@nestjs/swagger';
import { FolderPickerService } from './folder-picker.service';
import { ProjectPageQuery } from '../common/pagination.dto';
import { ProjectsService } from './projects.service';

@Controller('projects')
export class ProjectsController {
  constructor(
    private readonly projectsService: ProjectsService,
    private readonly folderPicker: FolderPickerService,
  ) {}

  @Post('pick-folder')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Open the native folder picker on the API host',
    description:
      'Local requests only. Returns a path when selected or null on cancellation. Only one picker can be open; concurrent requests return 409. Returns 503 when a native picker is unavailable.',
  })
  @ApiOkResponse({
    schema: {
      type: 'object',
      required: ['path'],
      properties: {
        path: {
          type: 'string',
          nullable: true,
          example: '/Users/you/Developer',
        },
      },
    },
  })
  pickFolder(@Req() request: Request) {
    const address = request.socket.remoteAddress;
    const local =
      address === '127.0.0.1' ||
      address === '::1' ||
      address === '::ffff:127.0.0.1';
    let localOrigin = true;
    if (request.headers.origin) {
      try {
        localOrigin = ['127.0.0.1', 'localhost', '[::1]'].includes(
          new URL(request.headers.origin).hostname,
        );
      } catch {
        localOrigin = false;
      }
    }
    if (
      !local ||
      !localOrigin ||
      request.headers['sec-fetch-site'] === 'cross-site'
    ) {
      throw new ForbiddenException(
        'Native folder selection is only available to the local app',
      );
    }
    return this.folderPicker.pick();
  }

  @Post()
  create(@Body() createProjectDto: CreateProjectDto) {
    return this.projectsService.create(createProjectDto);
  }

  @Get()
  findAll(
    @Query('includeInactive', new DefaultValuePipe(false), ParseBoolPipe)
    includeInactive: boolean,
  ) {
    return this.projectsService.findAll(includeInactive);
  }

  @Get('page')
  @ApiOperation({
    summary:
      'Paginated active projects with search, sorting and filtered totals',
  })
  findPage(@Query() query: ProjectPageQuery) {
    return this.projectsService.findPage(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectsService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateProjectDto: UpdateProjectDto) {
    return this.projectsService.update(id, updateProjectDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectsService.remove(id);
  }

  @Post(':id/scan')
  scanProject(@Param('id') id: string) {
    return this.projectsService.scanProject(id);
  }

  @Post('detect')
  detectProjects(@Body() body: DetectProjectsDto) {
    return this.projectsService.detectProjects(body.basePath);
  }
}
