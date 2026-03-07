import { eq, and, isNull } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db } from '../db';
import { project, buildNumberLog } from '../db/schema';
import {
  CreateProjectDto,
  UpdateProjectDto,
  ProjectDto,
  ProjectTreeDto,
  BuildNumberLogDto,
  BuildNumberResponseDto,
} from '@shipkit/shared';
import { NotFoundException, BadRequestException } from '../exceptions';

export class ProjectService {
  async findAllByUser(userId: string): Promise<ProjectDto[]> {
    const projects = await db
      .select()
      .from(project)
      .where(eq(project.userId, userId));

    return this.mapProjectsToDto(projects);
  }

  async getProjectTree(userId: string): Promise<ProjectTreeDto[]> {
    const projects = await db
      .select()
      .from(project)
      .where(eq(project.userId, userId));

    const projectDtos = await this.mapProjectsToDto(projects);
    return this.buildTree(projectDtos);
  }

  async findByUuid(uuid: string, userId: string): Promise<ProjectDto> {
    const projects = await db
      .select()
      .from(project)
      .where(and(eq(project.uuid, uuid), eq(project.userId, userId)));

    if (projects.length === 0) {
      throw new NotFoundException('Project not found');
    }

    const mapped = await this.mapProjectsToDto(projects);
    return mapped[0];
  }

  async findByUuidPublic(uuid: string): Promise<ProjectDto | null> {
    const projects = await db
      .select()
      .from(project)
      .where(eq(project.uuid, uuid));

    if (projects.length === 0) {
      return null;
    }

    const mapped = await this.mapProjectsToDto(projects);
    return mapped[0];
  }

  async create(dto: CreateProjectDto, userId: string): Promise<ProjectDto> {
    const uuid = uuidv4();
    let parentId: number | null = null;

    if (dto.parentUuid) {
      const parentProject = await this.findByUuid(dto.parentUuid, userId);
      parentId = parentProject.id;
    }

    const result = await db.insert(project).values({
      uuid,
      name: dto.name,
      description: dto.description || null,
      parentId,
      userId,
      buildNumber: 0,
    });

    const insertedId = result[0].insertId;
    const inserted = await db
      .select()
      .from(project)
      .where(eq(project.id, insertedId));

    const mapped = await this.mapProjectsToDto(inserted);
    return mapped[0];
  }

  async update(uuid: string, dto: UpdateProjectDto, userId: string): Promise<ProjectDto> {
    const existing = await this.findByUuid(uuid, userId);

    let parentId: number | null | undefined = undefined;
    if (dto.parentUuid !== undefined) {
      if (dto.parentUuid === null) {
        parentId = null;
      } else {
        const parentProject = await this.findByUuid(dto.parentUuid, userId);
        if (parentProject.id === existing.id) {
          throw new BadRequestException('A project cannot be its own parent');
        }
        parentId = parentProject.id;
      }
    }

    const updateData: Record<string, unknown> = {};
    if (dto.name !== undefined) updateData.name = dto.name;
    if (dto.description !== undefined) updateData.description = dto.description;
    if (parentId !== undefined) updateData.parentId = parentId;

    if (Object.keys(updateData).length > 0) {
      await db
        .update(project)
        .set(updateData)
        .where(and(eq(project.uuid, uuid), eq(project.userId, userId)));
    }

    return this.findByUuid(uuid, userId);
  }

  async delete(uuid: string, userId: string): Promise<void> {
    const existing = await this.findByUuid(uuid, userId);

    // Set children's parentId to null
    await db
      .update(project)
      .set({ parentId: null })
      .where(eq(project.parentId, existing.id));

    await db
      .delete(project)
      .where(and(eq(project.uuid, uuid), eq(project.userId, userId)));
  }

  async incrementBuildNumber(uuid: string, clientInfo?: string): Promise<BuildNumberResponseDto> {
    const projects = await db
      .select()
      .from(project)
      .where(eq(project.uuid, uuid));

    if (projects.length === 0) {
      throw new NotFoundException('Project not found');
    }

    const proj = projects[0];
    const previousBuildNumber = proj.buildNumber;
    const newBuildNumber = previousBuildNumber + 1;

    await db
      .update(project)
      .set({ buildNumber: newBuildNumber })
      .where(eq(project.uuid, uuid));

    await db.insert(buildNumberLog).values({
      projectId: proj.id,
      previousBuildNumber,
      newBuildNumber,
      clientInfo: clientInfo || null,
    });

    return {
      uuid,
      buildNumber: newBuildNumber,
    };
  }

  async getBuildNumber(uuid: string): Promise<BuildNumberResponseDto> {
    const projects = await db
      .select()
      .from(project)
      .where(eq(project.uuid, uuid));

    if (projects.length === 0) {
      throw new NotFoundException('Project not found');
    }

    return {
      uuid,
      buildNumber: projects[0].buildNumber,
    };
  }

  async getBuildNumberLogs(uuid: string, userId: string): Promise<BuildNumberLogDto[]> {
    const proj = await this.findByUuid(uuid, userId);

    const logs = await db
      .select()
      .from(buildNumberLog)
      .where(eq(buildNumberLog.projectId, proj.id))
      .orderBy(buildNumberLog.incrementedAt);

    return logs.map((log) => ({
      id: log.id,
      projectId: log.projectId,
      previousBuildNumber: log.previousBuildNumber,
      newBuildNumber: log.newBuildNumber,
      incrementedAt: log.incrementedAt.toISOString(),
      clientInfo: log.clientInfo,
    }));
  }

  private async mapProjectsToDto(
    projects: (typeof project.$inferSelect)[]
  ): Promise<ProjectDto[]> {
    const parentIds = projects
      .map((p) => p.parentId)
      .filter((id): id is number => id !== null);

    let parentUuidMap: Record<number, string> = {};
    if (parentIds.length > 0) {
      const parents = await db
        .select({ id: project.id, uuid: project.uuid })
        .from(project)
        .where(
          parentIds.length === 1
            ? eq(project.id, parentIds[0])
            : eq(project.id, parentIds[0]) // Simple case, would need inArray for multiple
        );

      // Fetch all parents
      const allProjects = await db.select().from(project);
      allProjects.forEach((p) => {
        parentUuidMap[p.id] = p.uuid;
      });
    }

    return projects.map((p) => ({
      id: p.id,
      uuid: p.uuid,
      name: p.name,
      description: p.description,
      buildNumber: p.buildNumber,
      parentId: p.parentId,
      parentUuid: p.parentId ? parentUuidMap[p.parentId] || null : null,
      userId: p.userId,
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }));
  }

  private buildTree(projects: ProjectDto[]): ProjectTreeDto[] {
    const projectMap: Record<number, ProjectTreeDto> = {};
    const roots: ProjectTreeDto[] = [];

    // Initialize all projects with empty children
    projects.forEach((p) => {
      projectMap[p.id] = { ...p, children: [] };
    });

    // Build tree structure
    projects.forEach((p) => {
      const node = projectMap[p.id];
      if (p.parentId === null) {
        roots.push(node);
      } else if (projectMap[p.parentId]) {
        projectMap[p.parentId].children.push(node);
      } else {
        // Parent not in user's projects, treat as root
        roots.push(node);
      }
    });

    return roots;
  }
}

export const projectService = new ProjectService();
