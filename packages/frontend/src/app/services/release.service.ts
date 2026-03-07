import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import {
  ReleaseDto,
  ReleaseWithProjectsDto,
  CreateReleaseDto,
  UpdateReleaseDto,
} from '@shipkit/shared';

@Injectable({ providedIn: 'root' })
export class ReleaseService {
  releases = signal<ReleaseDto[]>([]);
  selectedRelease = signal<ReleaseWithProjectsDto | null>(null);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(private api: ApiService) {}

  async loadReleases(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.get<ReleaseDto[]>('/releases'));
      this.releases.set(data);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load releases');
      console.error('Load releases error:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async getRelease(uuid: string): Promise<ReleaseWithProjectsDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.get<ReleaseWithProjectsDto>(`/releases/${uuid}`)
      );
      this.selectedRelease.set(data);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load release');
      console.error('Get release error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async createRelease(dto: CreateReleaseDto): Promise<ReleaseWithProjectsDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.post<ReleaseWithProjectsDto>('/releases', dto)
      );
      this.releases.update((releases) => [...releases, data]);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to create release');
      console.error('Create release error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateRelease(uuid: string, dto: UpdateReleaseDto): Promise<ReleaseDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.put<ReleaseDto>(`/releases/${uuid}`, dto)
      );
      this.releases.update((releases) =>
        releases.map((r) => (r.uuid === uuid ? data : r))
      );
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to update release');
      console.error('Update release error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteRelease(uuid: string): Promise<boolean> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.api.delete(`/releases/${uuid}`));
      this.releases.update((releases) => releases.filter((r) => r.uuid !== uuid));
      if (this.selectedRelease()?.uuid === uuid) {
        this.selectedRelease.set(null);
      }
      return true;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to delete release');
      console.error('Delete release error:', err);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async attachProjects(uuid: string, projectUuids: string[]): Promise<ReleaseWithProjectsDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.post<ReleaseWithProjectsDto>(`/releases/${uuid}/projects`, {
          projectUuids,
        })
      );
      this.selectedRelease.set(data);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to attach projects');
      console.error('Attach projects error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async detachProjects(uuid: string, projectUuids: string[]): Promise<ReleaseWithProjectsDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.delete<ReleaseWithProjectsDto>(`/releases/${uuid}/projects`, {
          projectUuids,
        })
      );
      this.selectedRelease.set(data);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to detach projects');
      console.error('Detach projects error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }
}
