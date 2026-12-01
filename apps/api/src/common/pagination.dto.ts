import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class PaginationQuery {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ default: 10, minimum: 1, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 10;
}

export class ProjectPageQuery extends PaginationQuery {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(200) search = '';
  @ApiPropertyOptional({ enum: ['size', 'name', 'recent'] })
  @IsIn(['size', 'name', 'recent'])
  sort: 'size' | 'name' | 'recent' = 'size';
}

export class ActivityPageQuery extends PaginationQuery {
  @ApiPropertyOptional({ enum: ['all', 'scan', 'cleanup'] })
  @IsIn(['all', 'scan', 'cleanup'])
  kind: 'all' | 'scan' | 'cleanup' = 'all';
  @ApiPropertyOptional({
    enum: ['all', 'pending', 'active', 'completed', 'failed'],
  })
  @IsIn(['all', 'pending', 'active', 'completed', 'failed'])
  status = 'all';
}
