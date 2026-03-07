import { eq, and } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { config } from '../db/schema';
import {
  CreateConfigDto,
  UpdateConfigDto,
  ConfigDto,
  ConfigListItemDto,
  PublicConfigDto,
  PublicConfigFullDto,
} from '@shipkit/shared';
import { NotFoundException, BadRequestException } from '../exceptions';

export class ConfigService {
  async findAllByUser(userId: string): Promise<ConfigListItemDto[]> {
    const configs = await db
      .select()
      .from(config)
      .where(eq(config.userId, userId));

    // Group by UUID
    const grouped: Record<string, ConfigListItemDto> = {};

    configs.forEach((c) => {
      if (!grouped[c.uuid]) {
        grouped[c.uuid] = {
          uuid: c.uuid,
          tags: [],
        };
      }
      grouped[c.uuid].tags.push({
        id: c.id,
        tag: c.tag,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      });
    });

    return Object.values(grouped);
  }

  async findAllByUuid(uuid: string, userId: string): Promise<ConfigDto[]> {
    const configs = await db
      .select()
      .from(config)
      .where(and(eq(config.uuid, uuid), eq(config.userId, userId)));

    return configs.map((c) => this.mapToDto(c));
  }

  async findByUuidAndTag(uuid: string, tag: string, userId: string): Promise<ConfigDto> {
    const configs = await db
      .select()
      .from(config)
      .where(
        and(
          eq(config.uuid, uuid),
          eq(config.tag, tag),
          eq(config.userId, userId)
        )
      );

    if (configs.length === 0) {
      throw new NotFoundException('Config not found');
    }

    return this.mapToDto(configs[0]);
  }

  async create(dto: CreateConfigDto, userId: string): Promise<ConfigDto> {
    const configUuid = dto.uuid || uuidv4();

    // Validate JSON content
    if (typeof dto.content !== 'object' || dto.content === null) {
      throw new BadRequestException('Content must be a valid JSON object');
    }

    // Check if uuid+tag combination already exists
    const existing = await db
      .select()
      .from(config)
      .where(
        and(
          eq(config.uuid, configUuid),
          eq(config.tag, dto.tag),
          eq(config.userId, userId)
        )
      );

    if (existing.length > 0) {
      throw new BadRequestException('Config with this UUID and tag already exists');
    }

    const result = await db.insert(config).values({
      uuid: configUuid,
      tag: dto.tag,
      content: dto.content,
      userId,
    });

    const insertedId = result[0].insertId;
    const inserted = await db
      .select()
      .from(config)
      .where(eq(config.id, insertedId));

    return this.mapToDto(inserted[0]);
  }

  async update(uuid: string, tag: string, dto: UpdateConfigDto, userId: string): Promise<ConfigDto> {
    await this.findByUuidAndTag(uuid, tag, userId);

    // Validate JSON content
    if (typeof dto.content !== 'object' || dto.content === null) {
      throw new BadRequestException('Content must be a valid JSON object');
    }

    await db
      .update(config)
      .set({ content: dto.content })
      .where(
        and(
          eq(config.uuid, uuid),
          eq(config.tag, tag),
          eq(config.userId, userId)
        )
      );

    return this.findByUuidAndTag(uuid, tag, userId);
  }

  async delete(uuid: string, tag: string, userId: string): Promise<void> {
    await this.findByUuidAndTag(uuid, tag, userId);

    await db
      .delete(config)
      .where(
        and(
          eq(config.uuid, uuid),
          eq(config.tag, tag),
          eq(config.userId, userId)
        )
      );
  }

  async deleteAllByUuid(uuid: string, userId: string): Promise<void> {
    const configs = await this.findAllByUuid(uuid, userId);

    if (configs.length === 0) {
      throw new NotFoundException('No configs found with this UUID');
    }

    await db
      .delete(config)
      .where(and(eq(config.uuid, uuid), eq(config.userId, userId)));
  }

  async getPublicConfig(uuid: string, tag: string): Promise<PublicConfigDto | null> {
    const configs = await db
      .select()
      .from(config)
      .where(and(eq(config.uuid, uuid), eq(config.tag, tag)));

    if (configs.length === 0) {
      return null;
    }

    return {
      uuid: configs[0].uuid,
      tag: configs[0].tag,
      content: configs[0].content as Record<string, unknown>,
    };
  }

  async getPublicConfigFull(uuid: string, tag: string): Promise<PublicConfigFullDto | null> {
    const configs = await db
      .select()
      .from(config)
      .where(and(eq(config.uuid, uuid), eq(config.tag, tag)));

    if (configs.length === 0) {
      return null;
    }

    return {
      uuid: configs[0].uuid,
      tag: configs[0].tag,
      content: configs[0].content as Record<string, unknown>,
      createdAt: configs[0].createdAt.toISOString(),
      updatedAt: configs[0].updatedAt.toISOString(),
    };
  }

  private mapToDto(cfg: typeof config.$inferSelect): ConfigDto {
    return {
      id: cfg.id,
      uuid: cfg.uuid,
      tag: cfg.tag,
      content: cfg.content as Record<string, unknown>,
      userId: cfg.userId,
      createdAt: cfg.createdAt.toISOString(),
      updatedAt: cfg.updatedAt.toISOString(),
    };
  }
}

export const configService = new ConfigService();
