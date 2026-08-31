import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @ApiProperty({ minLength: 8, example: 'Employee123!' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  oldPassword: string;

  @ApiProperty({ minLength: 8, example: 'Employee456!' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  newPassword: string;

  @ApiProperty({ minLength: 8, example: 'Employee456!' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  confirmPassword: string;
}
