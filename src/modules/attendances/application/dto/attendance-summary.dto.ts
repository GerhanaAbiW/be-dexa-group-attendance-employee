import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsOptional } from 'class-validator';

export class AttendanceSummaryQueryDto {
  @ApiPropertyOptional({ example: '2026-08-01', description: 'Default: awal bulan berjalan' })
  @IsOptional()
  @IsDateString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-08-29', description: 'Default: hari ini' })
  @IsOptional()
  @IsDateString()
  to?: string;
}
