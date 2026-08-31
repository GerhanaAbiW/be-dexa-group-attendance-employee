import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { ChangePasswordUseCase } from '../src/modules/users/application/use-cases/change-password.use-case';
import { Employee } from '../src/modules/users/domain/entities/employee.entity';
import { EmployeeRepository } from '../src/modules/users/domain/repositories/employee.repository';
import { RabbitMqPublisher } from '../src/shared/messaging/rabbitmq.publisher';
import { PasswordService } from '../src/shared/security/password.service';

describe('ChangePasswordUseCase', () => {
  const employee = new Employee({
    id: '1257e32d-2bc7-4b4e-ae3f-4f5877c32a25',
    email: 'employee@dexagroup.com',
    passwordHash: 'old-hash',
    name: 'Budi Santoso',
    position: 'Software Engineer',
    phoneNumber: null,
    photoUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  it('rejects a different password confirmation', async () => {
    const useCase = createUseCase().useCase;
    await expect(
      useCase.execute(employee.id, {
        oldPassword: 'Employee123!',
        newPassword: 'Employee456!',
        confirmPassword: 'Different456!',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects an incorrect old password', async () => {
    const context = createUseCase();
    context.passwords.compare.mockResolvedValue(false);
    await expect(
      context.useCase.execute(employee.id, {
        oldPassword: 'WrongPassword!',
        newPassword: 'Employee456!',
        confirmPassword: 'Employee456!',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('hashes and stores a valid new password', async () => {
    const context = createUseCase();
    context.passwords.compare.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
    context.passwords.hash.mockResolvedValue('new-hash');

    await expect(
      context.useCase.execute(employee.id, {
        oldPassword: 'Employee123!',
        newPassword: 'Employee456!',
        confirmPassword: 'Employee456!',
      }),
    ).resolves.toEqual({ message: 'Password berhasil diperbarui' });
    expect(context.repository.updatePassword).toHaveBeenCalledWith(employee.id, 'new-hash');
  });

  function createUseCase() {
    const repository = {
      findById: jest.fn().mockResolvedValue(employee),
      updatePassword: jest.fn(),
    } as unknown as jest.Mocked<EmployeeRepository>;
    const passwords = {
      compare: jest.fn(),
      hash: jest.fn(),
    } as unknown as jest.Mocked<PasswordService>;
    const publisher = { publish: jest.fn() } as unknown as jest.Mocked<RabbitMqPublisher>;
    return {
      repository,
      passwords,
      useCase: new ChangePasswordUseCase(repository, passwords, publisher),
    };
  }
});
