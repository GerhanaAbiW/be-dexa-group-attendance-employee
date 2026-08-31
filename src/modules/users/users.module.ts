import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { EMPLOYEE_REPOSITORY } from './domain/repositories/employee.repository';
import { GetProfileUseCase } from './application/use-cases/get-profile.use-case';
import { LoginUseCase } from './application/use-cases/login.use-case';
import { UpdateProfileUseCase } from './application/use-cases/update-profile.use-case';
import { ChangePasswordUseCase } from './application/use-cases/change-password.use-case';
import { JwtStrategy } from './infrastructure/auth/jwt.strategy';
import { AuthController } from './infrastructure/controllers/auth.controller';
import { ProfileController } from './infrastructure/controllers/profile.controller';
import { EmployeeEventsController } from './infrastructure/messaging/employee-events.controller';
import { PrismaEmployeeRepository } from './infrastructure/repositories/prisma-employee.repository';
import { FirebaseProfilePhotoStorageService } from './infrastructure/firebase/firebase-profile-photo-storage.service';
import { PROFILE_PHOTO_STORAGE } from './domain/services/profile-photo-storage';
import { PasswordService } from '../../shared/security/password.service';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN', '8h') as any },
      }),
    }),
  ],
  controllers: [AuthController, ProfileController, EmployeeEventsController],
  providers: [
    LoginUseCase,
    GetProfileUseCase,
    UpdateProfileUseCase,
    ChangePasswordUseCase,
    JwtStrategy,
    PasswordService,
    { provide: EMPLOYEE_REPOSITORY, useClass: PrismaEmployeeRepository },
    { provide: PROFILE_PHOTO_STORAGE, useClass: FirebaseProfilePhotoStorageService },
  ],
  exports: [EMPLOYEE_REPOSITORY],
})
export class UsersModule {}
