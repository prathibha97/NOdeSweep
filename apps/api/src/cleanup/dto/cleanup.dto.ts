import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  ValidateIf,
} from 'class-validator';
import { CleanupStrategy } from '../entities/cleanup-job.entity';

export class CreateCleanupJobDto {
  @IsIn(['all', 'specific', 'unused', 'older-than'])
  strategy: CleanupStrategy;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  targetPaths: string[];

  @ValidateIf(
    (o) => o.strategy === 'older-than' || o.olderThanDays !== undefined,
  )
  @IsInt()
  @Min(1)
  olderThanDays?: number;

  @IsOptional()
  @IsBoolean()
  dryRun?: boolean = true;
}
