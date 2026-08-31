import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { RabbitMqPublisher } from '../../../../shared/messaging/rabbitmq.publisher';
import { PasswordService } from '../../../../shared/security/password.service';
import {
  EMPLOYEE_REPOSITORY,
  EmployeeRepository,
} from '../../domain/repositories/employee.repository';
import { ChangePasswordDto } from '../dto/change-password.dto';

@Injectable()
export class ChangePasswordUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY) private readonly employees: EmployeeRepository,
    private readonly passwords: PasswordService,
    private readonly publisher: RabbitMqPublisher,
  ) {}

  async execute(employeeId: string, dto: ChangePasswordDto) {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException('Konfirmasi password baru tidak sama');
    }

    const employee = await this.employees.findById(employeeId);
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');
    if (!(await this.passwords.compare(dto.oldPassword, employee.passwordHash))) {
      throw new UnauthorizedException('Password lama salah');
    }
    if (await this.passwords.compare(dto.newPassword, employee.passwordHash)) {
      throw new BadRequestException('Password baru harus berbeda dari password lama');
    }

    await this.employees.updatePassword(employeeId, await this.passwords.hash(dto.newPassword));
    const profile = employee.toPrimitives();
    await this.publisher.publish('employee.profile.updated', {
      employeeId,
      email: profile.email,
      name: profile.name,
      phoneNumber: profile.phoneNumber,
      photoUrl: profile.photoUrl,
      changedFields: ['password'],
    });

    return { message: 'Password berhasil diperbarui' };
  }
}
