import { Attendance, AttendanceKind } from '../entities/attendance.entity';

export const ATTENDANCE_REPOSITORY = Symbol('ATTENDANCE_REPOSITORY');

export interface AttendanceRepository {
  create(data: {
    employeeId: string;
    type: AttendanceKind;
    occurredAt: Date;
    workDate: Date;
    idempotencyKey: string;
  }): Promise<Attendance>;
  findByIdempotencyKey(key: string): Promise<Attendance | null>;
  findRange(employeeId: string, from: Date, to: Date): Promise<Attendance[]>;
}
