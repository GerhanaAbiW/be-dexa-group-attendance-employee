import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { App, applicationDefault, cert, getApps, initializeApp } from 'firebase-admin/app';
import { getStorage } from 'firebase-admin/storage';
import { randomUUID } from 'node:crypto';
import {
  ProfilePhotoInput,
  ProfilePhotoStorage,
} from '../../domain/services/profile-photo-storage';

@Injectable()
export class FirebaseProfilePhotoStorageService implements ProfilePhotoStorage {
  private readonly logger = new Logger(FirebaseProfilePhotoStorageService.name);
  private readonly bucketName: string | undefined;
  private app: App | undefined;

  constructor(private readonly config: ConfigService) {
    this.bucketName = this.config.get<string>('FIREBASE_STORAGE_BUCKET') || undefined;
  }

  async upload(employeeId: string, photo: ProfilePhotoInput): Promise<string> {
    if (!this.bucketName) {
      throw new ServiceUnavailableException('Firebase Storage belum dikonfigurasi');
    }

    try {
      const extension = photo.mimeType === 'image/png' ? 'png' : 'jpg';
      const objectPath = `profile-photos/${employeeId}/${Date.now()}-${randomUUID()}.${extension}`;
      const downloadToken = randomUUID();
      const bucket = getStorage(this.getFirebaseApp()).bucket(this.bucketName);
      const object = bucket.file(objectPath);

      await object.save(photo.buffer, {
        resumable: false,
        metadata: {
          contentType: photo.mimeType,
          cacheControl: 'public,max-age=31536000',
          metadata: { firebaseStorageDownloadTokens: downloadToken },
        },
      });

      return `https://firebasestorage.googleapis.com/v0/b/${encodeURIComponent(
        bucket.name,
      )}/o/${encodeURIComponent(objectPath)}?alt=media&token=${downloadToken}`;
    } catch (error) {
      this.logger.error(
        'Gagal mengunggah foto profil ke Firebase Storage',
        error instanceof Error ? error.stack : undefined,
      );
      throw new ServiceUnavailableException('Gagal mengunggah foto profil');
    }
  }

  private getFirebaseApp() {
    if (this.app) return this.app;
    const appName = 'attendance-profile-storage';
    const existing = getApps().find((app) => app.name === appName);
    if (existing) {
      this.app = existing;
      return existing;
    }

    const encoded = this.config.get<string>('FIREBASE_SERVICE_ACCOUNT_BASE64');
    const credential = encoded
      ? cert(JSON.parse(Buffer.from(encoded, 'base64').toString('utf8')))
      : applicationDefault();
    this.app = initializeApp(
      {
        credential,
        projectId: this.config.get<string>('FIREBASE_PROJECT_ID') || undefined,
        storageBucket: this.bucketName,
      },
      appName,
    );
    return this.app;
  }
}
