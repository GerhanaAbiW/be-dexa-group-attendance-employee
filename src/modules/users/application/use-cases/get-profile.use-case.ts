import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import {
  EMPLOYEE_REPOSITORY,
  EmployeeRepository,
} from '../../domain/repositories/employee.repository';

@Injectable()
export class GetProfileUseCase {
  constructor(@Inject(EMPLOYEE_REPOSITORY) private readonly employees: EmployeeRepository) {}

  async execute(employeeId: string) {
    const employee = await this.employees.findById(employeeId);
    if (!employee) throw new NotFoundException('Karyawan tidak ditemukan');
    return employee.toPublic();
  }
}
