import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import {
  ProjectDto,
  ProjectTreeDto,
  CreateProjectDto,
  UpdateProjectDto,
  BuildNumberLogDto,
} from '@shipkit/shared';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  projects = signal<ProjectDto[]>([]);
  projectTree = signal<ProjectTreeDto[]>([]);
  selectedProject = signal<ProjectDto | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(private api: ApiService) {}

  async loadProjects(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.get<ProjectDto[]>('/projects'));
      this.projects.set(data);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load projects');
      console.error('Load projects error:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async loadProjectTree(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.get<ProjectTreeDto[]>('/projects/tree'));
      this.projectTree.set(data);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load project tree');
      console.error('Load project tree error:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async getProject(uuid: string): Promise<ProjectDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.get<ProjectDto>(`/projects/${uuid}`));
      this.selectedProject.set(data);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load project');
      console.error('Get project error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async createProject(dto: CreateProjectDto): Promise<ProjectDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.post<ProjectDto>('/projects', dto));
      this.projects.update((projects) => [...projects, data]);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to create project');
      console.error('Create project error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateProject(uuid: string, dto: UpdateProjectDto): Promise<ProjectDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.put<ProjectDto>(`/projects/${uuid}`, dto));
      this.projects.update((projects) =>
        projects.map((p) => (p.uuid === uuid ? data : p))
      );
      if (this.selectedProject()?.uuid === uuid) {
        this.selectedProject.set(data);
      }
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to update project');
      console.error('Update project error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteProject(uuid: string): Promise<boolean> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.api.delete(`/projects/${uuid}`));
      this.projects.update((projects) => projects.filter((p) => p.uuid !== uuid));
      if (this.selectedProject()?.uuid === uuid) {
        this.selectedProject.set(null);
      }
      return true;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to delete project');
      console.error('Delete project error:', err);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async getBuildNumberLogs(uuid: string): Promise<BuildNumberLogDto[]> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      return await firstValueFrom(this.api.get<BuildNumberLogDto[]>(`/projects/${uuid}/build-logs`));
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load build logs');
      console.error('Get build logs error:', err);
      return [];
    } finally {
      this.isLoading.set(false);
    }
  }
}
