import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { PasswordService } from '../../../../shared/security/password.service';
import {
  EMPLOYEE_REPOSITORY,
  EmployeeRepository,
} from '../../domain/repositories/employee.repository';
import { LoginDto } from '../dto/login.dto';

@Injectable()
export class LoginUseCase {
  constructor(
    @Inject(EMPLOYEE_REPOSITORY) private readonly employees: EmployeeRepository,
    private readonly passwords: PasswordService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async execute(dto: LoginDto) {
    const employee = await this.employees.findByEmail(dto.email.toLowerCase());
    if (
      !employee ||
      !employee.isActive ||
      !(await this.passwords.compare(dto.password, employee.passwordHash))
    ) {
      throw new UnauthorizedException('Email atau password salah');
    }

    const expiresIn = this.config.get<string>('JWT_EXPIRES_IN', '8h');
    return {
      accessToken: await this.jwt.signAsync({ sub: employee.id, email: employee.email }),
      tokenType: 'Bearer',
      expiresIn,
      employee: employee.toPublic(),
    };
  }
}
