import { Body, Controller, Get, Patch, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { memoryStorage } from 'multer';
import { CurrentUser } from '../../../../shared/decorators/current-user.decorator';
import { AuthUser } from '../../../../shared/types/auth-user';
import { ChangePasswordDto } from '../../application/dto/change-password.dto';
import { UpdateProfileDto } from '../../application/dto/update-profile.dto';
import { ChangePasswordUseCase } from '../../application/use-cases/change-password.use-case';
import { EmployeeResponseDto } from '../../application/dto/employee-response.dto';
import { GetProfileUseCase } from '../../application/use-cases/get-profile.use-case';
import { UpdateProfileUseCase } from '../../application/use-cases/update-profile.use-case';
import { ProfilePhotoValidationPipe } from '../pipes/profile-photo-validation.pipe';

@ApiTags('profile')
@ApiBearerAuth()
@Controller('profile')
export class ProfileController {
  constructor(
    private readonly getProfile: GetProfileUseCase,
    private readonly updateProfile: UpdateProfileUseCase,
    private readonly changePassword: ChangePasswordUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lihat profil karyawan yang sedang login' })
  @ApiOkResponse({ type: EmployeeResponseDto })
  find(@CurrentUser() user: AuthUser) {
    return this.getProfile.execute(user.id);
  }

  @Patch()
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', format: 'email', example: 'employee@dexagroup.com' },
        name: { type: 'string', example: 'Budi Santoso' },
        phoneNumber: { type: 'string', example: '081234567890' },
        photo: {
          type: 'string',
          format: 'binary',
          description: 'File PNG, JPG, atau JPEG; maksimal 5 MB',
        },
      },
    },
  })
  @ApiOperation({ summary: 'Ubah email, nama, nomor handphone, atau unggah foto profil' })
  @ApiOkResponse({ type: EmployeeResponseDto })
  update(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateProfileDto,
    @UploadedFile(ProfilePhotoValidationPipe) photo?: Express.Multer.File,
  ) {
    return this.updateProfile.execute(
      user.id,
      dto,
      photo
        ? {
            buffer: photo.buffer,
            mimeType: photo.mimetype as 'image/png' | 'image/jpeg',
          }
        : undefined,
    );
  }

  @Patch('password')
  @ApiOperation({
    summary: 'Ganti password menggunakan password lama dan konfirmasi password baru',
  })
  @ApiOkResponse({ schema: { example: { message: 'Password berhasil diperbarui' } } })
  updatePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.changePassword.execute(user.id, dto);
  }
}
