import { Injectable } from '@nestjs/common';
import bcrypt from 'bcryptjs';

@Injectable()
export class PasswordService {
  hash(password: string) {
    return bcrypt.hash(password, 12);
  }

  compare(password: string, hash: string) {
    return bcrypt.compare(password, hash);
  }
}
