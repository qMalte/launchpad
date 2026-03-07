export interface CreateConfigDto {
    uuid?: string;
    tag: string;
    content: Record<string, unknown>;
}
export interface UpdateConfigDto {
    content: Record<string, unknown>;
}
export interface ConfigDto {
    id: number;
    uuid: string;
    tag: string;
    content: Record<string, unknown>;
    userId: string;
    createdAt: string;
    updatedAt: string;
}
export interface ConfigListItemDto {
    uuid: string;
    tags: ConfigTagDto[];
}
export interface ConfigTagDto {
    id: number;
    tag: string;
    createdAt: string;
    updatedAt: string;
}
export interface PublicConfigDto {
    uuid: string;
    tag: string;
    content: Record<string, unknown>;
}
export interface PublicConfigFullDto extends PublicConfigDto {
    createdAt: string;
    updatedAt: string;
}
//# sourceMappingURL=config.dto.d.ts.map