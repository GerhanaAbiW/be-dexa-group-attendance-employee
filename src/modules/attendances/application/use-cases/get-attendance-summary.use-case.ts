import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { AttendanceKind } from '../../domain/entities/attendance.entity';
import {
  ATTENDANCE_REPOSITORY,
  AttendanceRepository,
} from '../../domain/repositories/attendance.repository';
import { AttendanceSummaryQueryDto } from '../dto/attendance-summary.dto';

@Injectable()
export class GetAttendanceSummaryUseCase {
  constructor(@Inject(ATTENDANCE_REPOSITORY) private readonly attendances: AttendanceRepository) {}

  async execute(employeeId: string, query: AttendanceSummaryQueryDto) {
    const localToday = new Intl.DateTimeFormat('en-CA', {
      timeZone: process.env.APP_TIMEZONE ?? 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const from = query.from
      ? this.startOfDay(query.from)
      : this.startOfDay(`${localToday.slice(0, 8)}01`);
    const to = query.to ? this.endOfDay(query.to) : this.endOfDay(localToday);
    if (from > to) throw new BadRequestException('Tanggal from tidak boleh setelah to');
    if ((to.getTime() - from.getTime()) / 86_400_000 > 366)
      throw new BadRequestException('Rentang maksimum 366 hari');

    const records = await this.attendances.findRange(employeeId, from, to);
    const days = new Map<string, { date: string; checkIn: Date | null; checkOut: Date | null }>();
    for (const record of records) {
      const item = record.toPrimitives();
      const date = item.workDate.toISOString().slice(0, 10);
      const day = days.get(date) ?? { date, checkIn: null, checkOut: null };
      if (item.type === AttendanceKind.CHECK_IN) day.checkIn = item.occurredAt;
      else day.checkOut = item.occurredAt;
      days.set(date, day);
    }
    const allItems = [...days.values()].sort((left, right) => right.date.localeCompare(left.date));
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const total = allItems.length;
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
    const offset = (page - 1) * limit;

    return {
      from: from.toISOString().slice(0, 10),
      to: to.toISOString().slice(0, 10),
      items: allItems.slice(offset, offset + limit),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1 && total > 0,
      },
    };
  }

  private startOfDay(value: string) {
    return new Date(`${value}T00:00:00.000Z`);
  }
  private endOfDay(value: string) {
    return new Date(`${value}T23:59:59.999Z`);
  }
}
