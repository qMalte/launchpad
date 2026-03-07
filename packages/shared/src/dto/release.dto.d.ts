import { ProjectDto } from './project.dto';
export interface CreateReleaseDto {
    name?: string;
    version: string;
    notes?: string;
    projectUuids?: string[];
}
export interface UpdateReleaseDto {
    name?: string;
    version?: string;
    notes?: string;
}
export interface ReleaseDto {
    id: number;
    uuid: string;
    name: string | null;
    version: string;
    notes: string | null;
    userId: string;
    createdAt: string;
    updatedAt: string;
}
export interface ReleaseWithProjectsDto extends ReleaseDto {
    projects: ProjectDto[];
}
export interface AttachProjectsDto {
    projectUuids: string[];
}
export interface DetachProjectsDto {
    projectUuids: string[];
}
//# sourceMappingURL=release.dto.d.ts.map