import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsPhoneNumber, IsString, IsUrl, MinLength, ValidateIf } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: '081234567890' })
  @IsOptional()
  @IsPhoneNumber('ID')
  phoneNumber?: string;

  @ApiPropertyOptional({ example: 'https://cdn.example.com/employees/photo.jpg' })
  @IsOptional()
  @IsUrl({ protocols: ['https'], require_protocol: true })
  photoUrl?: string;

  @ApiPropertyOptional({ minLength: 8 })
  @IsOptional()
  @IsString()
  @MinLength(8)
  newPassword?: string;

  @ApiPropertyOptional({ description: 'Wajib jika newPassword dikirim' })
  @ValidateIf((dto: UpdateProfileDto) => dto.newPassword !== undefined)
  @IsString()
  currentPassword?: string;
}
