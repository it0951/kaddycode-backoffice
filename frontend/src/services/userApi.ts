import api from './api';
import type { PageResult } from './types';

export interface User {
    id: number;
    tenantId: number | null;
    tenantName: string | null;
    email: string;
    name: string;
    company: string | null;
    project: string | null;
    role: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateUserRequest {
    tenantId?: number;
    email: string;
    password: string;
    name: string;
    company?: string;
    project?: string;
    role: string;
    active: boolean;
}

export interface UpdateUserRequest {
    tenantId?: number;
    name?: string;
    company?: string;
    project?: string;
    role?: string;
    active?: boolean;
}

export const userApi = {
    getPaged: (page: number, size: number, keyword: string, role: string, active: string) =>
        api.get<PageResult<User>>(
            `/users/paged?page=${page}&size=${size}&keyword=${encodeURIComponent(keyword)}&role=${role}&active=${active}`
        ),
    getById: (id: number) => api.get<User>(`/users/${id}`),
    create: (data: CreateUserRequest) => api.post<User>('/users', data),
    update: (id: number, data: UpdateUserRequest) => api.put<User>(`/users/${id}`, data),
    toggleActive: (id: number) => api.patch<User>(`/users/${id}/toggle-active`),
    updateRole: (id: number, role: string) => api.patch<User>(`/users/${id}/role`, { role }),
    delete: (id: number) => api.delete(`/users/${id}`),
};