import api from './api';

export interface CodeGroupDto {
    id: number;
    groupCode: string;
    groupName: string;
    description: string;
    sortOrder: number;
    active: boolean;
    createdAt: string;
    updatedAt: string;
    codes?: CodeDto[];
}

export interface CodeDto {
    id: number;
    groupId: number;
    groupCode: string;
    code: string;
    codeName: string;
    description: string;
    sortOrder: number;
    active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CodeGroupRequest {
    groupCode: string;
    groupName: string;
    description: string;
    sortOrder: number;
    active: boolean;
}

export interface CodeRequest {
    groupId: number;
    code: string;
    codeName: string;
    description: string;
    sortOrder: number;
    active: boolean;
}

// CodeGroup API
export const codeGroupApi = {
    getAll: (keyword?: string) =>
        api.get<CodeGroupDto[]>('/code-groups', { params: { keyword } }),

    getById: (id: number) =>
        api.get<CodeGroupDto>(`/code-groups/${id}`),

    create: (data: CodeGroupRequest) =>
        api.post<CodeGroupDto>('/code-groups', data),

    update: (id: number, data: CodeGroupRequest) =>
        api.put<CodeGroupDto>(`/code-groups/${id}`, data),

    delete: (id: number) =>
        api.delete(`/code-groups/${id}`),
};

// Code API
export const codeApi = {
    getByGroupId: (groupId: number, keyword?: string) =>
        api.get<CodeDto[]>('/codes', { params: { groupId, keyword } }),

    create: (data: CodeRequest) =>
        api.post<CodeDto>('/codes', data),

    update: (id: number, data: CodeRequest) =>
        api.put<CodeDto>(`/codes/${id}`, data),

    delete: (id: number) =>
        api.delete(`/codes/${id}`),
};