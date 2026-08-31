import { UnsupportedMediaTypeException } from '@nestjs/common';
import { ProfilePhotoValidationPipe } from '../src/modules/users/infrastructure/pipes/profile-photo-validation.pipe';

describe('ProfilePhotoValidationPipe', () => {
  const pipe = new ProfilePhotoValidationPipe();

  it('accepts a PNG whose signature, MIME type, and extension match', () => {
    const file = {
      originalname: 'profile.png',
      mimetype: 'image/png',
      buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
      size: 8,
    } as Express.Multer.File;
    expect(pipe.transform(file)).toBe(file);
  });

  it('rejects a file with a forged image MIME type', () => {
    const file = {
      originalname: 'profile.jpg',
      mimetype: 'image/jpeg',
      buffer: Buffer.from('not-an-image'),
      size: 12,
    } as Express.Multer.File;
    expect(() => pipe.transform(file)).toThrow(UnsupportedMediaTypeException);
  });
});
