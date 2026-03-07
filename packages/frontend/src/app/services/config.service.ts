import { Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api.service';
import {
  ConfigDto,
  ConfigListItemDto,
  CreateConfigDto,
  UpdateConfigDto,
} from '@shipkit/shared';
import { environment } from '../../environments/environment';

function getApiUrl(): string {
  if (environment.production) {
    return `${window.location.origin}/api`;
  }
  return `${environment.apiUrl}/api`;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  configs = signal<ConfigListItemDto[]>([]);
  selectedConfigs = signal<ConfigDto[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  constructor(private api: ApiService) {}

  async loadConfigs(): Promise<void> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.get<ConfigListItemDto[]>('/configs'));
      this.configs.set(data);
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load configs');
      console.error('Load configs error:', err);
    } finally {
      this.isLoading.set(false);
    }
  }

  async loadConfigsByUuid(uuid: string): Promise<ConfigDto[]> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.get<ConfigDto[]>(`/configs/by-uuid/${uuid}`)
      );
      this.selectedConfigs.set(data);
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to load configs');
      console.error('Load configs by UUID error:', err);
      return [];
    } finally {
      this.isLoading.set(false);
    }
  }

  async createConfig(dto: CreateConfigDto): Promise<ConfigDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(this.api.post<ConfigDto>('/configs', dto));

      // Update configs list
      this.configs.update((configs) => {
        const existing = configs.find((c) => c.uuid === data.uuid);
        if (existing) {
          return configs.map((c) =>
            c.uuid === data.uuid
              ? {
                  ...c,
                  tags: [
                    ...c.tags,
                    {
                      id: data.id,
                      tag: data.tag,
                      createdAt: data.createdAt,
                      updatedAt: data.updatedAt,
                    },
                  ],
                }
              : c
          );
        } else {
          return [
            ...configs,
            {
              uuid: data.uuid,
              tags: [
                {
                  id: data.id,
                  tag: data.tag,
                  createdAt: data.createdAt,
                  updatedAt: data.updatedAt,
                },
              ],
            },
          ];
        }
      });

      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to create config');
      console.error('Create config error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async updateConfig(
    uuid: string,
    tag: string,
    dto: UpdateConfigDto
  ): Promise<ConfigDto | null> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      const data = await firstValueFrom(
        this.api.put<ConfigDto>(`/configs/${uuid}/${tag}`, dto)
      );
      this.selectedConfigs.update((configs) =>
        configs.map((c) => (c.uuid === uuid && c.tag === tag ? data : c))
      );
      return data;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to update config');
      console.error('Update config error:', err);
      return null;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteConfig(uuid: string, tag: string): Promise<boolean> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.api.delete(`/configs/${uuid}/${tag}`));

      // Update configs list
      this.configs.update((configs) => {
        return configs
          .map((c) => {
            if (c.uuid === uuid) {
              return {
                ...c,
                tags: c.tags.filter((t) => t.tag !== tag),
              };
            }
            return c;
          })
          .filter((c) => c.tags.length > 0);
      });

      this.selectedConfigs.update((configs) =>
        configs.filter((c) => !(c.uuid === uuid && c.tag === tag))
      );

      return true;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to delete config');
      console.error('Delete config error:', err);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  async deleteAllByUuid(uuid: string): Promise<boolean> {
    this.isLoading.set(true);
    this.error.set(null);

    try {
      await firstValueFrom(this.api.delete(`/configs/by-uuid/${uuid}`));

      this.configs.update((configs) => configs.filter((c) => c.uuid !== uuid));
      this.selectedConfigs.update((configs) => configs.filter((c) => c.uuid !== uuid));

      return true;
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'Failed to delete configs');
      console.error('Delete all configs error:', err);
      return false;
    } finally {
      this.isLoading.set(false);
    }
  }

  getPublicUrl(uuid: string, tag: string): string {
    return `${getApiUrl()}/configs/public/${uuid}/${tag}`;
  }

  getPublicUrlFull(uuid: string, tag: string): string {
    return `${getApiUrl()}/configs/public/${uuid}/${tag}/full`;
  }
}
