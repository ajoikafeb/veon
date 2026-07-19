import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from './dto/categories.dto';

@Injectable()
export class CategoriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findFirst({
      where: {
        OR: [{ name: dto.name }, { slug: dto.slug }],
      },
    });

    if (existing) {
      throw new ConflictException(
        existing.name === dto.name
          ? `Category name "${dto.name}" already exists`
          : `Category slug "${dto.slug}" already exists`,
      );
    }

    return this.prisma.category.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        icon: dto.icon,
      },
    });
  }

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findById(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }

    return category;
  }

  async findBySlug(slug: string) {
    const category = await this.prisma.category.findUnique({
      where: { slug },
    });

    if (!category) {
      throw new NotFoundException(`Category with slug "${slug}" not found`);
    }

    return category;
  }

  async update(id: string, dto: UpdateCategoryDto) {
    await this.findById(id);

    if (dto.name || dto.slug) {
      const existing = await this.prisma.category.findFirst({
        where: {
          AND: [
            { id: { not: id } },
            {
              OR: [
                ...(dto.name ? [{ name: dto.name }] : []),
                ...(dto.slug ? [{ slug: dto.slug }] : []),
              ],
            },
          ],
        },
      });

      if (existing) {
        throw new ConflictException(
          existing.name === dto.name
            ? `Category name "${dto.name}" already exists`
            : `Category slug "${dto.slug}" already exists`,
        );
      }
    }

    return this.prisma.category.update({
      where: { id },
      data: {
        name: dto.name,
        slug: dto.slug,
        icon: dto.icon,
        isActive: dto.isActive,
        sortOrder: dto.sortOrder,
      },
    });
  }

  async delete(id: string) {
    const category = await this.findById(id);

    const campaignCount = await this.prisma.campaign.count({
      where: { categoryId: id },
    });

    if (campaignCount > 0) {
      throw new ConflictException(
        `Cannot delete category "${category.name}" — ${campaignCount} campaign(s) are linked to it`,
      );
    }

    await this.prisma.category.delete({ where: { id } });

    return { deleted: true, id };
  }
}
