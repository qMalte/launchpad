import { eq, and, inArray } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { release, releaseProject, project } from '../db/schema';
import {
  CreateReleaseDto,
  UpdateReleaseDto,
  ReleaseDto,
  ReleaseWithProjectsDto,
  ProjectDto,
} from '@shipkit/shared';
import { NotFoundException } from '../exceptions';

export class ReleaseService {
  async findAllByUser(userId: string): Promise<ReleaseDto[]> {
    const releases = await db
      .select()
      .from(release)
      .where(eq(release.userId, userId));

    return releases.map((r) => this.mapToDto(r));
  }

  async findByUuid(uuid: string, userId: string): Promise<ReleaseDto> {
    const releases = await db
      .select()
      .from(release)
      .where(and(eq(release.uuid, uuid), eq(release.userId, userId)));

    if (releases.length === 0) {
      throw new NotFoundException('Release not found');
    }

    return this.mapToDto(releases[0]);
  }

  async findByUuidWithProjects(uuid: string, userId: string): Promise<ReleaseWithProjectsDto> {
    const rel = await this.findByUuid(uuid, userId);

    const projects = await this.getProjectsForRelease(rel.id);

    return {
      ...rel,
      projects,
    };
  }

  async create(dto: CreateReleaseDto, userId: string): Promise<ReleaseWithProjectsDto> {
    const uuid = uuidv4();

    const result = await db.insert(release).values({
      uuid,
      name: dto.name || null,
      version: dto.version,
      notes: dto.notes || null,
      userId,
    });

    const insertedId = result[0].insertId;

    // Attach projects if provided
    if (dto.projectUuids && dto.projectUuids.length > 0) {
      await this.attachProjectsByUuids(insertedId, dto.projectUuids, userId);
    }

    const inserted = await db
      .select()
      .from(release)
      .where(eq(release.id, insertedId));

    const projects = await this.getProjectsForRelease(insertedId);

    return {
      ...this.mapToDto(inserted[0]),
      projects,
    };
  }

  async update(uuid: string, dto: UpdateReleaseDto, userId: string): Promise<ReleaseDto> {
    const existing = await this.findByUuid(uuid, userId);

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.version !== undefined) updateData.version = dto.version;
    if (dto.notes !== undefined) updateData.notes = dto.notes;

    if (Object.keys(updateData).length > 0) {
      await db
        .update(release)
        .set(updateData)
        .where(and(eq(release.uuid, uuid), eq(release.userId, userId)));
    }

    return this.findByUuid(uuid, userId);
  }

  async delete(uuid: string, userId: string): Promise<void> {
    await this.findByUuid(uuid, userId);

    await db
      .delete(release)
      .where(and(eq(release.uuid, uuid), eq(release.userId, userId)));
  }

  async attachProjects(uuid: string, projectUuids: string[], userId: string): Promise<ReleaseWithProjectsDto> {
    const rel = await this.findByUuid(uuid, userId);

    await this.attachProjectsByUuids(rel.id, projectUuids, userId);

    return this.findByUuidWithProjects(uuid, userId);
  }

  async detachProjects(uuid: string, projectUuids: string[], userId: string): Promise<ReleaseWithProjectsDto> {
    const rel = await this.findByUuid(uuid, userId);

    // Get project IDs from UUIDs
    const projects = await db
      .select()
      .from(project)
      .where(and(eq(project.userId, userId)));

    const projectIdMap: Record<string, number> = {};
    projects.forEach((p) => {
      projectIdMap[p.uuid] = p.id;
    });

    const projectIds = projectUuids
      .map((uuid) => projectIdMap[uuid])
      .filter((id): id is number => id !== undefined);

    if (projectIds.length > 0) {
      for (const projectId of projectIds) {
        await db
          .delete(releaseProject)
          .where(
            and(
              eq(releaseProject.releaseId, rel.id),
              eq(releaseProject.projectId, projectId)
            )
          );
      }
    }

    return this.findByUuidWithProjects(uuid, userId);
  }

  private async attachProjectsByUuids(
    releaseId: number,
    projectUuids: string[],
    userId: string
  ): Promise<void> {
    // Get project IDs from UUIDs
    const projects = await db
      .select()
      .from(project)
      .where(eq(project.userId, userId));

    const projectIdMap: Record<string, number> = {};
    projects.forEach((p) => {
      projectIdMap[p.uuid] = p.id;
    });

    for (const uuid of projectUuids) {
      const projectId = projectIdMap[uuid];
      if (projectId) {
        // Check if already attached
        const existing = await db
          .select()
          .from(releaseProject)
          .where(
            and(
              eq(releaseProject.releaseId, releaseId),
              eq(releaseProject.projectId, projectId)
            )
          );

        if (existing.length === 0) {
          await db.insert(releaseProject).values({
            releaseId,
            projectId,
          });
        }
      }
    }
  }

  private async getProjectsForRelease(releaseId: number): Promise<ProjectDto[]> {
    const releaseProjects = await db
      .select()
      .from(releaseProject)
      .where(eq(releaseProject.releaseId, releaseId));

    if (releaseProjects.length === 0) {
      return [];
    }

    const projectIds = releaseProjects.map((rp) => rp.projectId);

    const projects = await db
      .select()
      .from(project)
      .where(inArray(project.id, projectIds));

    return projects.map((p) => ({
      id: p.id,
      uuid: p.uuid,
      name: p.name,
      description: p.description,
      buildNumber: p.buildNumber,
      parentId: p.parentId,
      parentUuid: null,
      userId: p.userId,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));
  }

  private mapToDto(rel: typeof release.$inferSelect): ReleaseDto {
    return {
      id: rel.id,
      uuid: rel.uuid,
      name: rel.name,
      version: rel.version,
      notes: rel.notes,
      userId: rel.userId,
      createdAt: rel.createdAt.toISOString(),
      updatedAt: rel.updatedAt.toISOString(),
    };
  }
}

export const releaseService = new ReleaseService();
