import { RecordAttendanceUseCase } from '../src/modules/attendances/application/use-cases/record-attendance.use-case';
import {
  Attendance,
  AttendanceKind,
} from '../src/modules/attendances/domain/entities/attendance.entity';
import { AttendanceRepository } from '../src/modules/attendances/domain/repositories/attendance.repository';
import { RabbitMqPublisher } from '../src/shared/messaging/rabbitmq.publisher';

describe('RecordAttendanceUseCase', () => {
  it('records and publishes a check-in event', async () => {
    const repository: jest.Mocked<AttendanceRepository> = {
      findByIdempotencyKey: jest.fn().mockResolvedValue(null),
      findRange: jest.fn(),
      create: jest
        .fn()
        .mockImplementation(
          async (data) => new Attendance({ id: 'attendance-id', ...data, createdAt: new Date() }),
        ),
    };
    const publisher = {
      publish: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<RabbitMqPublisher>;
    const useCase = new RecordAttendanceUseCase(repository, publisher);

    const result = await useCase.execute(
      'employee-id',
      AttendanceKind.CHECK_IN,
      '2026-08-28T18:00:00.000Z',
      'request-id',
    );

    expect(result.type).toBe(AttendanceKind.CHECK_IN);
    expect(repository.create).toHaveBeenCalledTimes(1);
    expect(repository.create.mock.calls[0][0].workDate.toISOString().slice(0, 10)).toBe(
      '2026-08-29',
    );
    expect(publisher.publish).toHaveBeenCalledWith(
      'attendance.recorded',
      expect.objectContaining({ id: 'attendance-id' }),
    );
  });

  it('returns the existing record for an idempotent retry', async () => {
    const existing = new Attendance({
      id: 'attendance-id',
      employeeId: 'employee-id',
      type: AttendanceKind.CHECK_IN,
      occurredAt: new Date(),
      workDate: new Date(),
      idempotencyKey: 'request-id',
      createdAt: new Date(),
    });
    const repository = {
      findByIdempotencyKey: jest.fn().mockResolvedValue(existing),
      create: jest.fn(),
      findRange: jest.fn(),
    } as unknown as jest.Mocked<AttendanceRepository>;
    const publisher = { publish: jest.fn() } as unknown as jest.Mocked<RabbitMqPublisher>;

    await new RecordAttendanceUseCase(repository, publisher).execute(
      'employee-id',
      AttendanceKind.CHECK_IN,
      undefined,
      'request-id',
    );

    expect(repository.create).not.toHaveBeenCalled();
    expect(publisher.publish).not.toHaveBeenCalled();
  });
});
