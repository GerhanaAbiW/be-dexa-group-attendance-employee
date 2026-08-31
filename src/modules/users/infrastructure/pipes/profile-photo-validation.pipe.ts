import { Injectable, PipeTransform, UnsupportedMediaTypeException } from '@nestjs/common';
import { extname } from 'node:path';

const MAX_PROFILE_PHOTO_SIZE = 5 * 1024 * 1024;

@Injectable()
export class ProfilePhotoValidationPipe implements PipeTransform<
  Express.Multer.File | undefined,
  Express.Multer.File | undefined
> {
  transform(file: Express.Multer.File | undefined) {
    if (!file) return undefined;

    const extension = extname(file.originalname).toLowerCase();
    const validExtension = ['.png', '.jpg', '.jpeg'].includes(extension);
    const validMimeType = ['image/png', 'image/jpeg'].includes(file.mimetype);
    const validSignature =
      (file.mimetype === 'image/png' && this.isPng(file.buffer)) ||
      (file.mimetype === 'image/jpeg' && this.isJpeg(file.buffer));

    if (!validExtension || !validMimeType || !validSignature) {
      throw new UnsupportedMediaTypeException('Foto profil hanya boleh berupa PNG, JPG, atau JPEG');
    }
    if (file.size > MAX_PROFILE_PHOTO_SIZE) {
      throw new UnsupportedMediaTypeException('Ukuran foto profil maksimal 5 MB');
    }
    return file;
  }

  private isPng(buffer: Buffer) {
    const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return (
      buffer.length >= signature.length && signature.every((byte, index) => buffer[index] === byte)
    );
  }

  private isJpeg(buffer: Buffer) {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
}
