import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { EventEnvelope } from '../../../../shared/messaging/event-envelope';
import { PasswordService } from '../../../../shared/security/password.service';
import {
  EMPLOYEE_REPOSITORY,
  EmployeeRepository,
  SyncEmployeeInput,
} from '../../domain/repositories/employee.repository';
import { Inject } from '@nestjs/common';

interface EmployeeEventPayload extends Omit<SyncEmployeeInput, 'passwordHash'> {
  initialPassword?: string;
  resetPassword?: string;
}

@Controller()
export class EmployeeEventsController {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY) private readonly employees: EmployeeRepository,
    private readonly passwords: PasswordService,
  ) {}

  @EventPattern('employee.created')
  created(@Payload() event: EventEnvelope<EmployeeEventPayload>) {
    return this.sync(event);
  }

  @EventPattern('employee.updated')
  updated(@Payload() event: EventEnvelope<EmployeeEventPayload>) {
    return this.sync(event);
  }

  private async sync(event: EventEnvelope<EmployeeEventPayload>) {
    const rawPassword = event.payload.initialPassword ?? event.payload.resetPassword;
    const passwordHash = rawPassword ? await this.passwords.hash(rawPassword) : undefined;
    await this.employees.sync({ ...event.payload, passwordHash });
  }

  @EventPattern('employee.deactivated')
  async deactivate(@Payload() event: EventEnvelope<EmployeeEventPayload>) {
    await this.employees.sync({ ...event.payload, isActive: false });
  }
}
