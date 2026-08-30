import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../../../shared/decorators/current-user.decorator';
import { AuthUser } from '../../../../shared/types/auth-user';
import { UpdateProfileDto } from '../../application/dto/update-profile.dto';
import { EmployeeResponseDto } from '../../application/dto/employee-response.dto';
import { GetProfileUseCase } from '../../application/use-cases/get-profile.use-case';
import { UpdateProfileUseCase } from '../../application/use-cases/update-profile.use-case';

@ApiTags('profile')
@ApiBearerAuth()
@Controller('profile')
export class ProfileController {
  constructor(
    private readonly getProfile: GetProfileUseCase,
    private readonly updateProfile: UpdateProfileUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Lihat profil karyawan yang sedang login' })
  @ApiOkResponse({ type: EmployeeResponseDto })
  find(@CurrentUser() user: AuthUser) {
    return this.getProfile.execute(user.id);
  }

  @Patch()
  @ApiOperation({ summary: 'Ubah foto, nomor handphone, atau password' })
  @ApiOkResponse({ type: EmployeeResponseDto })
  update(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.updateProfile.execute(user.id, dto);
  }
}
