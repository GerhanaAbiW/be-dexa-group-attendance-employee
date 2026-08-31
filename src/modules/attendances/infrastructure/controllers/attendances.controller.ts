import { Body, Controller, Get, Headers, HttpCode, HttpStatus, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiHeader,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../../../../shared/decorators/current-user.decorator';
import { AuthUser } from '../../../../shared/types/auth-user';
import { AttendanceKind } from '../../domain/entities/attendance.entity';
import { AttendanceSummaryQueryDto } from '../../application/dto/attendance-summary.dto';
import { RecordAttendanceDto } from '../../application/dto/record-attendance.dto';
import {
  AttendanceResponseDto,
  AttendanceSummaryResponseDto,
} from '../../application/dto/attendance-response.dto';
import { GetAttendanceSummaryUseCase } from '../../application/use-cases/get-attendance-summary.use-case';
import { RecordAttendanceUseCase } from '../../application/use-cases/record-attendance.use-case';

@ApiTags('attendances')
@ApiBearerAuth()
@Controller('attendances')
export class AttendancesController {
  constructor(
    private readonly record: RecordAttendanceUseCase,
    private readonly summary: GetAttendanceSummaryUseCase,
  ) {}

  @Post('check-in')
  @HttpCode(HttpStatus.CREATED)
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'UUID unik untuk retry aman',
  })
  @ApiOperation({ summary: 'Catat absen masuk' })
  @ApiCreatedResponse({ type: AttendanceResponseDto })
  checkIn(
    @CurrentUser() user: AuthUser,
    @Body() dto: RecordAttendanceDto,
    @Headers('idempotency-key') key?: string,
  ) {
    return this.record.execute(user.id, AttendanceKind.CHECK_IN, dto.occurredAt, key);
  }

  @Post('check-out')
  @ApiHeader({
    name: 'Idempotency-Key',
    required: false,
    description: 'UUID unik untuk retry aman',
  })
  @ApiOperation({ summary: 'Catat absen pulang' })
  @ApiCreatedResponse({ type: AttendanceResponseDto })
  checkOut(
    @CurrentUser() user: AuthUser,
    @Body() dto: RecordAttendanceDto,
    @Headers('idempotency-key') key?: string,
  ) {
    return this.record.execute(user.id, AttendanceKind.CHECK_OUT, dto.occurredAt, key);
  }

  @Get('summary')
  @ApiOperation({
    summary: 'Summary absensi dengan pagination; default awal bulan sampai hari ini',
  })
  @ApiOkResponse({ type: AttendanceSummaryResponseDto })
  getSummary(@CurrentUser() user: AuthUser, @Query() query: AttendanceSummaryQueryDto) {
    return this.summary.execute(user.id, query);
  }
}
