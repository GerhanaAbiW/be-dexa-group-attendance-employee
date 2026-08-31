import { RabbitMqPublisher } from '../src/shared/messaging/rabbitmq.publisher';
import { Employee } from '../src/modules/users/domain/entities/employee.entity';
import { EmployeeRepository } from '../src/modules/users/domain/repositories/employee.repository';
import { ProfilePhotoStorage } from '../src/modules/users/domain/services/profile-photo-storage';
import { UpdateProfileUseCase } from '../src/modules/users/application/use-cases/update-profile.use-case';

describe('UpdateProfileUseCase', () => {
  it('updates email, name, and stores the Firebase photo URL', async () => {
    const original = employee();
    const updated = employee({
      email: 'budi@dexagroup.com',
      name: 'Budi Santoso Baru',
      photoUrl: 'https://firebasestorage.googleapis.com/photo.jpg',
    });
    const repository = {
      findById: jest.fn().mockResolvedValue(original),
      findByEmail: jest.fn().mockResolvedValue(null),
      updateProfile: jest.fn().mockResolvedValue(updated),
    } as unknown as jest.Mocked<EmployeeRepository>;
    const storage = {
      upload: jest.fn().mockResolvedValue('https://firebasestorage.googleapis.com/photo.jpg'),
    } as jest.Mocked<ProfilePhotoStorage>;
    const publisher = { publish: jest.fn() } as unknown as jest.Mocked<RabbitMqPublisher>;
    const useCase = new UpdateProfileUseCase(repository, storage, publisher);

    const result = await useCase.execute(
      original.id,
      { email: 'budi@dexagroup.com', name: 'Budi Santoso Baru' },
      { buffer: Buffer.from('image'), mimeType: 'image/jpeg' },
    );

    expect(storage.upload).toHaveBeenCalledWith(original.id, expect.any(Object));
    expect(repository.updateProfile).toHaveBeenCalledWith(
      original.id,
      expect.objectContaining({
        email: 'budi@dexagroup.com',
        name: 'Budi Santoso Baru',
        photoUrl: 'https://firebasestorage.googleapis.com/photo.jpg',
      }),
    );
    expect(result.photoUrl).toContain('firebasestorage.googleapis.com');
  });
});

function employee(overrides: Partial<ConstructorParameters<typeof Employee>[0]> = {}) {
  return new Employee({
    id: '1257e32d-2bc7-4b4e-ae3f-4f5877c32a25',
    email: 'employee@dexagroup.com',
    passwordHash: 'hash',
    name: 'Budi Santoso',
    position: 'Software Engineer',
    phoneNumber: '081234567890',
    photoUrl: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  });
}
