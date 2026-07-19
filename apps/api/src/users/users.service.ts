import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IdentityTier, SocialPlatform } from '@prisma/client';

interface CreateUserInput {
  email: string;
  name: string;
  avatar?: string;
  googleId?: string;
  walletAddress?: string;
}

interface UpdateUserInput {
  name?: string;
  avatar?: string;
  country?: string;
  language?: string;
  walletAddress?: string;
  identityTier?: string;
}

interface SocialAccountInput {
  platform: string;
  platformId: string;
  username: string;
}

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private prisma: PrismaService) {}

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        wallet: true,
        socialAccounts: true,
        identity: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      include: {
        wallet: true,
        socialAccounts: true,
        identity: true,
      },
    });
  }

  async findByGoogleId(googleId: string) {
    return this.prisma.user.findFirst({
      where: { googleId },
      include: {
        wallet: true,
        socialAccounts: true,
        identity: true,
      },
    });
  }

  async create(data: CreateUserInput) {
    return this.prisma.user.create({
      data: {
        email: data.email,
        name: data.name,
        avatar: data.avatar,
        googleId: data.googleId,
        walletAddress: data.walletAddress,
        role: 'WORKER',
        identityTier: 'SUS',
        reputationScore: 0,
        totalCompleted: 0,
      },
      include: {
        wallet: true,
        socialAccounts: true,
        identity: true,
      },
    });
  }

  async update(id: string, data: UpdateUserInput) {
    const existingUser = await this.findById(id);

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.prisma.user.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.avatar && { avatar: data.avatar }),
        ...(data.country && { country: data.country }),
        ...(data.language && { language: data.language }),
        ...(data.walletAddress && { walletAddress: data.walletAddress }),
        ...(data.identityTier && { identityTier: data.identityTier as IdentityTier }),
      },
      include: {
        wallet: true,
        socialAccounts: true,
        identity: true,
      },
    });
  }

  async connectSocialAccount(userId: string, socialAccount: SocialAccountInput) {
    const existingUser = await this.findById(userId);

    if (!existingUser) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const existingAccount = await this.prisma.socialAccount.findFirst({
      where: {
        userId,
        platform: socialAccount.platform as SocialPlatform,
        platformId: socialAccount.platformId,
      },
    });

    if (existingAccount) {
      return this.prisma.socialAccount.update({
        where: { id: existingAccount.id },
        data: {
          username: socialAccount.username,
          verified: true,
        },
      });
    }

    return this.prisma.socialAccount.create({
      data: {
        userId,
        platform: socialAccount.platform as SocialPlatform,
        platformId: socialAccount.platformId,
        username: socialAccount.username,
        verified: true,
      },
    });
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        wallet: {
          select: {
            id: true,
            availablePoint: true,
            createdAt: true,
          },
        },
        socialAccounts: {
          select: {
            id: true,
            platform: true,
            username: true,
            verified: true,
            connectedAt: true,
          },
        },
        identity: {
          select: {
            id: true,
            verifiedAt: true,
            walletVerified: true,
          },
        },
        _count: {
          select: {
            campaignTasks: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      role: user.role,
      identityTier: user.identityTier,
      reputationScore: user.reputationScore,
      totalCompleted: user.totalCompleted,
      wallet: user.wallet
        ? {
            address: user.walletAddress ?? '',
            balance: user.wallet.availablePoint.toString(),
            connectedAt: user.wallet.createdAt,
          }
        : null,
      socialAccounts: user.socialAccounts,
      identity: user.identity,
      stats: {
        totalTasks: user._count.campaignTasks,
        totalReviews: 0,
      },
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
