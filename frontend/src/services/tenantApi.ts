import api from './api';
import type { PageResult } from './types';

export interface Tenant {
    id: number; name: string; apiKey: string;
    aiProvider: string; aiModel: string;
    internalServerUrl: string; active: boolean; createdAt: string;
}
export interface CreateTenantRequest {
    name: string; aiProvider: string; aiModel: string; internalServerUrl: string;
}

export const tenantApi = {
    getAll: () => api.get<Tenant[]>('/tenants'),
    getPaged: (page: number, size: number, keyword: string) =>
        api.get<PageResult<Tenant>>(`/tenants/paged?page=${page}&size=${size}&keyword=${encodeURIComponent(keyword)}`),
    create: (data: CreateTenantRequest) => api.post<Tenant>('/tenants', data),
    update: (id: number, data: Partial<Tenant>) => api.put<Tenant>(`/tenants/${id}`, data),
    regenerateKey: (id: number) => api.post<Tenant>(`/tenants/${id}/regenerate-key`),
    delete: (id: number) => api.delete(`/tenants/${id}`),
};