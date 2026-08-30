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
import { UpdateProfileDto } from '../dto/update-profile.dto';

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY) private readonly employees: EmployeeRepository,
    private readonly passwords: PasswordService,
    private readonly publisher: RabbitMqPublisher,
  ) {}

  async execute(employeeId: string, dto: UpdateProfileDto) {
    if (!dto.phoneNumber && !dto.photoUrl && !dto.newPassword) {
      throw new BadRequestException('Minimal satu perubahan harus dikirim');
    }
    const current = await this.employees.findById(employeeId);
    if (!current) throw new NotFoundException('Karyawan tidak ditemukan');

    let passwordHash: string | undefined;
    if (dto.newPassword) {
      if (
        !dto.currentPassword ||
        !(await this.passwords.compare(dto.currentPassword, current.passwordHash))
      ) {
        throw new UnauthorizedException('Password saat ini salah');
      }
      passwordHash = await this.passwords.hash(dto.newPassword);
    }

    const employee = await this.employees.updateProfile(employeeId, {
      phoneNumber: dto.phoneNumber,
      photoUrl: dto.photoUrl,
      passwordHash,
    });
    const changedFields = [
      dto.phoneNumber && 'phoneNumber',
      dto.photoUrl && 'photoUrl',
      dto.newPassword && 'password',
    ].filter(Boolean) as string[];
    await this.publisher.publish('employee.profile.updated', {
      employeeId,
      email: employee.email,
      name: employee.toPrimitives().name,
      phoneNumber: employee.toPrimitives().phoneNumber,
      photoUrl: employee.toPrimitives().photoUrl,
      changedFields,
    });
    return employee.toPublic();
  }
}
