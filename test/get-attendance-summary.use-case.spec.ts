import { GetAttendanceSummaryUseCase } from '../src/modules/attendances/application/use-cases/get-attendance-summary.use-case';
import {
  Attendance,
  AttendanceKind,
} from '../src/modules/attendances/domain/entities/attendance.entity';
import { AttendanceRepository } from '../src/modules/attendances/domain/repositories/attendance.repository';

describe('GetAttendanceSummaryUseCase', () => {
  it('groups check-in and check-out by work date', async () => {
    const base = {
      employeeId: 'employee-id',
      workDate: new Date('2026-08-29'),
      createdAt: new Date(),
    };
    const repository = {
      create: jest.fn(),
      findByIdempotencyKey: jest.fn(),
      findRange: jest.fn().mockResolvedValue([
        new Attendance({
          ...base,
          id: 'in',
          type: AttendanceKind.CHECK_IN,
          occurredAt: new Date('2026-08-29T01:00:00Z'),
          idempotencyKey: 'in',
        }),
        new Attendance({
          ...base,
          id: 'out',
          type: AttendanceKind.CHECK_OUT,
          occurredAt: new Date('2026-08-29T10:00:00Z'),
          idempotencyKey: 'out',
        }),
      ]),
    } as unknown as jest.Mocked<AttendanceRepository>;

    const result = await new GetAttendanceSummaryUseCase(repository).execute('employee-id', {
      from: '2026-08-01',
      to: '2026-08-29',
    });

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toEqual(expect.objectContaining({ date: '2026-08-29' }));
    expect(result.items[0].checkIn).toBeInstanceOf(Date);
    expect(result.items[0].checkOut).toBeInstanceOf(Date);
    expect(result.pagination).toEqual({
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    });
  });

  it('paginates grouped days from the newest date', async () => {
    const records = ['2026-08-31', '2026-08-30', '2026-08-29'].map(
      (date, index) =>
        new Attendance({
          id: `attendance-${index}`,
          employeeId: 'employee-id',
          workDate: new Date(date),
          createdAt: new Date(),
          type: AttendanceKind.CHECK_IN,
          occurredAt: new Date(`${date}T01:00:00Z`),
          idempotencyKey: `key-${index}`,
        }),
    );
    const repository = {
      findRange: jest.fn().mockResolvedValue(records),
    } as unknown as jest.Mocked<AttendanceRepository>;

    const result = await new GetAttendanceSummaryUseCase(repository).execute('employee-id', {
      from: '2026-08-01',
      to: '2026-08-31',
      page: 2,
      limit: 2,
    });

    expect(result.items.map((item) => item.date)).toEqual(['2026-08-29']);
    expect(result.pagination).toEqual(
      expect.objectContaining({ page: 2, limit: 2, total: 3, totalPages: 2 }),
    );
  });
});
