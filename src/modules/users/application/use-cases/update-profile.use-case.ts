import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RabbitMqPublisher } from '../../../../shared/messaging/rabbitmq.publisher';
import {
  EMPLOYEE_REPOSITORY,
  EmployeeRepository,
} from '../../domain/repositories/employee.repository';
import {
  PROFILE_PHOTO_STORAGE,
  ProfilePhotoInput,
  ProfilePhotoStorage,
} from '../../domain/services/profile-photo-storage';
import { UpdateProfileDto } from '../dto/update-profile.dto';

@Injectable()
export class UpdateProfileUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY) private readonly employees: EmployeeRepository,
    @Inject(PROFILE_PHOTO_STORAGE) private readonly photos: ProfilePhotoStorage,
    private readonly publisher: RabbitMqPublisher,
  ) {}

  async execute(employeeId: string, dto: UpdateProfileDto, photo?: ProfilePhotoInput) {
    if (!dto.email && !dto.name && !dto.phoneNumber && !photo) {
      throw new BadRequestException('Minimal satu perubahan harus dikirim');
    }
    const current = await this.employees.findById(employeeId);
    if (!current) throw new NotFoundException('Karyawan tidak ditemukan');

    if (dto.email && dto.email !== current.email) {
      const owner = await this.employees.findByEmail(dto.email);
      if (owner && owner.id !== employeeId) {
        throw new ConflictException('Email sudah digunakan');
      }
    }

    const photoUrl = photo ? await this.photos.upload(employeeId, photo) : undefined;
    const employee = await this.employees.updateProfile(employeeId, {
      email: dto.email,
      name: dto.name,
      phoneNumber: dto.phoneNumber,
      photoUrl,
    });
    const changedFields = [
      dto.email && 'email',
      dto.name && 'name',
      dto.phoneNumber && 'phoneNumber',
      photo && 'photoUrl',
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
