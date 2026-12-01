import { Controller, Get, Query } from '@nestjs/common';
import { ActivityPageQuery } from '../common/pagination.dto';
import { ApiOperation } from '@nestjs/swagger';
import { ApiService } from './api.service';

@Controller('api')
export class ApiController {
  constructor(private readonly apiService: ApiService) {}

  @Get('activity')
  @ApiOperation({
    summary: 'Paginated scan and cleanup activity, newest first',
  })
  getActivity(@Query() query: ActivityPageQuery) {
    return this.apiService.getActivity(query);
  }

  @Get('dashboard')
  async getDashboardStats() {
    return this.apiService.getDashboardStats();
  }

  @Get('top-heaviest-projects')
  async getTopHeaviestProjects() {
    return this.apiService.getTopHeaviestProjects();
  }

  @Get('common-duplicated-dependencies')
  async getCommonDuplicatedDependencies() {
    return this.apiService.getCommonDuplicatedDependencies();
  }
}
