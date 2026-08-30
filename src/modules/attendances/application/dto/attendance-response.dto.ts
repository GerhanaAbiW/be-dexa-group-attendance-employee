import { ApiProperty } from '@nestjs/swagger';
import { AttendanceKind } from '../../domain/entities/attendance.entity';

export class AttendanceResponseDto {
  @ApiProperty({ format: 'uuid' })
  id: string;
  @ApiProperty({ format: 'uuid' })
  employeeId: string;
  @ApiProperty({ enum: AttendanceKind })
  type: AttendanceKind;
  @ApiProperty({ format: 'date-time' })
  occurredAt: string;
  @ApiProperty({ format: 'date' })
  workDate: string;
  @ApiProperty()
  idempotencyKey: string;
  @ApiProperty({ format: 'date-time' })
  createdAt: string;
}

export class AttendanceSummaryItemDto {
  @ApiProperty({ format: 'date' })
  date: string;
  @ApiProperty({ format: 'date-time', nullable: true })
  checkIn: string | null;
  @ApiProperty({ format: 'date-time', nullable: true })
  checkOut: string | null;
}

export class AttendanceSummaryResponseDto {
  @ApiProperty({ format: 'date' })
  from: string;
  @ApiProperty({ format: 'date' })
  to: string;
  @ApiProperty({ type: [AttendanceSummaryItemDto] })
  items: AttendanceSummaryItemDto[];
}
