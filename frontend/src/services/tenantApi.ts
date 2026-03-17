import api from './api';

export interface Tenant {
    id: number;
    name: string;
    apiKey: string;
    aiProvider: string;
    aiModel: string;
    internalServerUrl: string;
    active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface CreateTenantRequest {
    name: string;
    aiProvider: string;
    aiModel: string;
    internalServerUrl: string;
}

export interface UpdateTenantRequest {
    name?: string;
    aiProvider?: string;
    aiModel?: string;
    internalServerUrl?: string;
    active?: boolean;
}

export const tenantApi = {
    getAll: () => api.get<Tenant[]>('/tenants'),
    getById: (id: number) => api.get<Tenant>(`/tenants/${id}`),
    create: (req: CreateTenantRequest) => api.post<Tenant>('/tenants', req),
    update: (id: number, req: UpdateTenantRequest) => api.put<Tenant>(`/tenants/${id}`, req),
    regenerateKey: (id: number) => api.post<Tenant>(`/tenants/${id}/regenerate-key`),
    delete: (id: number) => api.delete(`/tenants/${id}`),
};