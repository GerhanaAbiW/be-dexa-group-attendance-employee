import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { EmployeeResponseDto } from './employee-response.dto';

export class LoginDto {
  @ApiProperty({ example: 'employee@dexagroup.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Employee123!', minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}

export class LoginResponseDto {
  @ApiProperty()
  accessToken: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ example: '8h' })
  expiresIn: string;

  @ApiProperty({ type: EmployeeResponseDto })
  employee: EmployeeResponseDto;
}
