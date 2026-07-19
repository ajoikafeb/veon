import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get(key: string) {
    const setting = await this.prisma.setting.findUnique({ where: { key } });

    if (!setting) {
      throw new NotFoundException(`Setting with key "${key}" not found`);
    }

    return {
      id: setting.id,
      key: setting.key,
      value: setting.value,
      type: setting.type,
      note: setting.note,
      updatedAt: setting.updatedAt,
    };
  }

  async set(key: string, value: string, type: string = 'string', note?: string) {
    return this.prisma.setting.upsert({
      where: { key },
      create: { key, value, type, note },
      update: { value, type, note },
    });
  }

  async getAll() {
    const settings = await this.prisma.setting.findMany({
      orderBy: { key: 'asc' },
    });

    return settings.map((s) => ({
      id: s.id,
      key: s.key,
      value: s.value,
      type: s.type,
      note: s.note,
      updatedAt: s.updatedAt,
    }));
  }
}
