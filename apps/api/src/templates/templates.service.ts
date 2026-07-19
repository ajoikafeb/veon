import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { SocialPlatform } from '@prisma/client';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
} from './dto/templates.dto';

@Injectable()
export class TemplatesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTemplateDto) {
    return this.prisma.template.create({
      data: {
        userId,
        name: dto.name,
        description: dto.description,
        platform: dto.platform,
        tasks: dto.tasks as any,
        proofSchema: dto.proofSchema as any,
      },
    });
  }

  async findAll(userId: string) {
    return this.prisma.template.findMany({
      where: {
        userId,
        isArchived: false,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string) {
    const template = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException(`Template with ID "${id}" not found`);
    }

    return template;
  }

  async update(id: string, userId: string, dto: UpdateTemplateDto) {
    const template = await this.findById(id);

    if (template.userId !== userId) {
      throw new ForbiddenException('You can only update your own templates');
    }

    return this.prisma.template.update({
      where: { id },
      data: {
        ...dto,
        tasks: dto.tasks ? (dto.tasks as any) : undefined,
        proofSchema: dto.proofSchema ? (dto.proofSchema as any) : undefined,
        version: { increment: 1 },
      },
    });
  }

  async archive(id: string, userId: string) {
    const template = await this.findById(id);

    if (template.userId !== userId) {
      throw new ForbiddenException('You can only archive your own templates');
    }

    return this.prisma.template.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  async clone(id: string, userId: string) {
    const original = await this.findById(id);

    return this.prisma.template.create({
      data: {
        userId,
        name: `${original.name} (Clone)`,
        description: original.description,
        platform: original.platform,
        tasks: original.tasks as any,
        proofSchema: original.proofSchema as any,
        isClone: true,
        clonedFrom: original.id,
      },
    });
  }

  async getTemplatesByPlatform(platform: SocialPlatform) {
    return this.prisma.template.findMany({
      where: {
        platform,
        isArchived: false,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
