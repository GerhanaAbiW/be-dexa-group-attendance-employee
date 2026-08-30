import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { RabbitMqPublisher } from '../../../../shared/messaging/rabbitmq.publisher';
import { AttendanceKind } from '../../domain/entities/attendance.entity';
import {
  ATTENDANCE_REPOSITORY,
  AttendanceRepository,
} from '../../domain/repositories/attendance.repository';

@Injectable()
export class RecordAttendanceUseCase {
  constructor(
    @Inject(ATTENDANCE_REPOSITORY) private readonly attendances: AttendanceRepository,
    private readonly publisher: RabbitMqPublisher,
  ) {}

  async execute(
    employeeId: string,
    type: AttendanceKind,
    occurredAtInput?: string,
    idempotencyKey?: string,
  ) {
    const key = idempotencyKey ?? randomUUID();
    const existing = await this.attendances.findByIdempotencyKey(key);
    if (existing) return existing.toPrimitives();

    const occurredAt = occurredAtInput ? new Date(occurredAtInput) : new Date();
    const localDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: process.env.APP_TIMEZONE ?? 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(occurredAt);
    const workDate = new Date(`${localDate}T00:00:00.000Z`);
    try {
      const attendance = await this.attendances.create({
        employeeId,
        type,
        occurredAt,
        workDate,
        idempotencyKey: key,
      });
      const result = attendance.toPrimitives();
      await this.publisher.publish('attendance.recorded', result);
      return result;
    } catch (error) {
      if ((error as { code?: string }).code === 'P2002') {
        throw new ConflictException(
          `${type === AttendanceKind.CHECK_IN ? 'Absen masuk' : 'Absen pulang'} hari ini sudah tercatat`,
        );
      }
      throw error;
    }
  }
}
