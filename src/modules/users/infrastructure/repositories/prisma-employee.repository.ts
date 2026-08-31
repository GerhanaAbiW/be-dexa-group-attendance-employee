import { Injectable } from '@nestjs/common';
import { Employee as PrismaEmployee } from '@prisma/client';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { Employee } from '../../domain/entities/employee.entity';
import {
  EmployeeRepository,
  SyncEmployeeInput,
} from '../../domain/repositories/employee.repository';

@Injectable()
export class PrismaEmployeeRepository implements EmployeeRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string) {
    const employee = await this.prisma.employee.findUnique({ where: { id } });
    return employee ? this.toDomain(employee) : null;
  }

  async findByEmail(email: string) {
    const employee = await this.prisma.employee.findUnique({ where: { email } });
    return employee ? this.toDomain(employee) : null;
  }

  async updateProfile(
    id: string,
    data: { email?: string; name?: string; phoneNumber?: string; photoUrl?: string },
  ) {
    return this.toDomain(await this.prisma.employee.update({ where: { id }, data }));
  }

  async updatePassword(id: string, passwordHash: string) {
    await this.prisma.employee.update({ where: { id }, data: { passwordHash } });
  }

  async sync(data: SyncEmployeeInput) {
    const employee = await this.prisma.employee.upsert({
      where: { id: data.id },
      create: {
        id: data.id,
        email: data.email.toLowerCase(),
        name: data.name,
        position: data.position,
        phoneNumber: data.phoneNumber,
        photoUrl: data.photoUrl,
        passwordHash: data.passwordHash ?? '',
        isActive: data.isActive ?? true,
      },
      update: {
        email: data.email.toLowerCase(),
        name: data.name,
        position: data.position,
        phoneNumber: data.phoneNumber,
        photoUrl: data.photoUrl,
        ...(data.passwordHash ? { passwordHash: data.passwordHash } : {}),
        ...(data.isActive === undefined ? {} : { isActive: data.isActive }),
      },
    });
    return this.toDomain(employee);
  }

  private toDomain(employee: PrismaEmployee) {
    return new Employee(employee);
  }
}
