export const PROFILE_PHOTO_STORAGE = Symbol('PROFILE_PHOTO_STORAGE');

export interface ProfilePhotoInput {
  buffer: Buffer;
  mimeType: 'image/png' | 'image/jpeg';
}

export interface ProfilePhotoStorage {
  upload(employeeId: string, photo: ProfilePhotoInput): Promise<string>;
}
