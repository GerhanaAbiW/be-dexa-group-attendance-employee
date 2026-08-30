import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class RecordAttendanceDto {
  @ApiPropertyOptional({
    description: 'Waktu client (ISO-8601). Jika kosong memakai waktu server.',
    example: '2026-08-29T08:00:00+07:00',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  occurredAt?: string;
}
