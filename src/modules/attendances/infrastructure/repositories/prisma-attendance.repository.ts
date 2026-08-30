import { Injectable } from '@nestjs/common';
import { Attendance as PrismaAttendance } from '@prisma/client';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { Attendance, AttendanceKind } from '../../domain/entities/attendance.entity';
import { AttendanceRepository } from '../../domain/repositories/attendance.repository';

@Injectable()
export class PrismaAttendanceRepository implements AttendanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    employeeId: string;
    type: AttendanceKind;
    occurredAt: Date;
    workDate: Date;
    idempotencyKey: string;
  }) {
    const row = await this.prisma.attendance.create({
      data,
    });
    return this.toDomain(row);
  }

  async findByIdempotencyKey(idempotencyKey: string) {
    const row = await this.prisma.attendance.findUnique({ where: { idempotencyKey } });
    return row ? this.toDomain(row) : null;
  }

  async findRange(employeeId: string, from: Date, to: Date) {
    const rows = await this.prisma.attendance.findMany({
      where: { employeeId, workDate: { gte: from, lte: to } },
      orderBy: { occurredAt: 'asc' },
    });
    return rows.map((row) => this.toDomain(row));
  }

  private toDomain(row: PrismaAttendance) {
    return new Attendance({ ...row, type: row.type as AttendanceKind });
  }
}
