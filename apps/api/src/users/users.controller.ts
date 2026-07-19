import {
  Controller,
  Get,
  Patch,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateProfileDto, UserProfileResponseDto } from './dto/users.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'Current user profile', type: UserProfileResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMe(@CurrentUser('id') userId: string): Promise<UserProfileResponseDto> {
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const profile = await this.usersService.getProfile(userId);

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      avatar: profile.avatar,
      role: profile.role,
      identityTier: profile.identityTier,
      reputationScore: profile.reputationScore,
      totalCompleted: profile.totalCompleted,
      wallet: profile.wallet,
    };
  }

  @Patch('me')
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update current user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated successfully', type: UserProfileResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async updateMe(
    @CurrentUser('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<UserProfileResponseDto> {
    if (!userId) {
      throw new UnauthorizedException('User not authenticated');
    }

    const updatedUser = await this.usersService.update(userId, updateProfileDto);

    return {
      id: updatedUser.id,
      email: updatedUser.email,
      name: updatedUser.name,
      avatar: updatedUser.avatar,
      role: updatedUser.role,
      identityTier: updatedUser.identityTier,
      reputationScore: updatedUser.reputationScore,
      totalCompleted: updatedUser.totalCompleted,
      wallet: updatedUser.wallet
        ? {
            address: updatedUser.walletAddress ?? '',
            balance: updatedUser.wallet.availablePoint.toString(),
            connectedAt: updatedUser.wallet.createdAt,
          }
        : undefined,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get public user profile' })
  @ApiResponse({ status: 200, description: 'Public user profile', type: UserProfileResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getPublicProfile(@Param('id') id: string): Promise<UserProfileResponseDto> {
    const profile = await this.usersService.getProfile(id);

    return {
      id: profile.id,
      email: profile.email,
      name: profile.name,
      avatar: profile.avatar,
      role: profile.role,
      identityTier: profile.identityTier,
      reputationScore: profile.reputationScore,
      totalCompleted: profile.totalCompleted,
      wallet: profile.wallet
        ? {
            address: profile.wallet.address,
            balance: profile.wallet.balance,
            connectedAt: profile.wallet.connectedAt,
          }
        : undefined,
    };
  }
}
