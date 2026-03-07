export interface CreateProjectDto {
    name: string;
    description?: string;
    parentUuid?: string;
}
export interface UpdateProjectDto {
    name?: string;
    description?: string;
    parentUuid?: string | null;
}
export interface ProjectDto {
    id: number;
    uuid: string;
    name: string;
    description: string | null;
    buildNumber: number;
    parentId: number | null;
    parentUuid: string | null;
    userId: string;
    createdAt: string;
    updatedAt: string;
}
export interface ProjectTreeDto extends ProjectDto {
    children: ProjectTreeDto[];
}
export interface BuildNumberIncrementDto {
    clientInfo?: string;
}
export interface BuildNumberResponseDto {
    uuid: string;
    buildNumber: number;
}
export interface BuildNumberLogDto {
    id: number;
    projectId: number;
    previousBuildNumber: number;
    newBuildNumber: number;
    incrementedAt: string;
    clientInfo: string | null;
}
//# sourceMappingURL=project.dto.d.ts.map