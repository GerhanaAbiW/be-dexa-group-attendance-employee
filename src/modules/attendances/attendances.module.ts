import { Module } from '@nestjs/common';
import { ATTENDANCE_REPOSITORY } from './domain/repositories/attendance.repository';
import { GetAttendanceSummaryUseCase } from './application/use-cases/get-attendance-summary.use-case';
import { RecordAttendanceUseCase } from './application/use-cases/record-attendance.use-case';
import { AttendancesController } from './infrastructure/controllers/attendances.controller';
import { PrismaAttendanceRepository } from './infrastructure/repositories/prisma-attendance.repository';

@Module({
  controllers: [AttendancesController],
  providers: [
    RecordAttendanceUseCase,
    GetAttendanceSummaryUseCase,
    { provide: ATTENDANCE_REPOSITORY, useClass: PrismaAttendanceRepository },
  ],
})
export class AttendancesModule {}
