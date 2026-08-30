import { Employee } from '../entities/employee.entity';

export const EMPLOYEE_REPOSITORY = Symbol('EMPLOYEE_REPOSITORY');

export interface SyncEmployeeInput {
  id: string;
  email: string;
  name: string;
  position: string;
  phoneNumber?: string | null;
  photoUrl?: string | null;
  passwordHash?: string;
  isActive?: boolean;
}

export interface EmployeeRepository {
  findById(id: string): Promise<Employee | null>;
  findByEmail(email: string): Promise<Employee | null>;
  updateProfile(
    id: string,
    data: { phoneNumber?: string; photoUrl?: string; passwordHash?: string },
  ): Promise<Employee>;
  sync(data: SyncEmployeeInput): Promise<Employee>;
}
