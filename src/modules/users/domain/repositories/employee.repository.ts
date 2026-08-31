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
    data: { email?: string; name?: string; phoneNumber?: string; photoUrl?: string },
  ): Promise<Employee>;
  updatePassword(id: string, passwordHash: string): Promise<void>;
  sync(data: SyncEmployeeInput): Promise<Employee>;
}
