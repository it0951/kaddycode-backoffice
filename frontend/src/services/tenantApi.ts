import api from './api';
import type { PageResult } from './types';

export interface TenantApiKey {
    id: number;
    tenantId: number;
    provider: string;
    apiKey: string;
    apiUrl: string;
    model: string;      // ← 추가
    active: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface TenantApiKeyRequest {
    providerCodeId?: number;  // ← 추가
    modelCodeId?: number;     // ← 추가
    provider: string;
    apiKey: string;
    apiUrl: string;
    model: string;
    active?: boolean;
}

export interface Tenant {
    id: number;
    name: string;
    apiKey: string;
    companyCodeId: number | null;    // ← 추가
    company: string;
    companyName: string;             // ← 추가
    departmentCodeId: number | null; // ← 추가
    department: string;
    departmentName: string;          // ← 추가
    projectCodeId: number | null;    // ← 추가
    project: string;
    projectName: string;             // ← 추가
    aiProvider: string;
    aiModel: string;
    internalServerUrl: string;
    active: boolean;
    createdAt: string;
    apiKeys?: TenantApiKey[];
}

export interface CreateTenantRequest {
    name: string;
    companyCodeId?: number;    // ← 추가
    departmentCodeId?: number; // ← 추가
    projectCodeId?: number;    // ← 추가
    company?: string;
    department?: string;
    project?: string;
    aiProvider: string;
    aiModel: string;
    internalServerUrl: string;
    active?: boolean;
    apiKeys?: TenantApiKeyRequest[];
}

export const tenantApi = {
    getAll: () =>
        api.get<Tenant[]>('/tenants'),

    getPaged: (page: number, size: number, keyword: string) =>
        api.get<PageResult<Tenant>>(`/tenants/paged?page=${page}&size=${size}&keyword=${encodeURIComponent(keyword)}`),

    create: (data: CreateTenantRequest) =>
        api.post<Tenant>('/tenants', data),

    update: (id: number, data: Partial<CreateTenantRequest>) =>
        api.put<Tenant>(`/tenants/${id}`, data),

    regenerateKey: (id: number) =>
        api.post<Tenant>(`/tenants/${id}/regenerate-key`),

    delete: (id: number) =>
        api.delete(`/tenants/${id}`),

    // TenantApiKey
    getApiKeys: (tenantId: number) =>
        api.get<TenantApiKey[]>(`/tenants/${tenantId}/api-keys`),

    saveApiKey: (tenantId: number, data: TenantApiKeyRequest) =>
        api.post<TenantApiKey>(`/tenants/${tenantId}/api-keys`, data),

    deleteApiKey: (tenantId: number, apiKeyId: number) =>
        api.delete(`/tenants/${tenantId}/api-keys/${apiKeyId}`),

    updateApiKey: (tenantId: number, apiKeyId: number, data: Partial<TenantApiKeyRequest>) =>
        api.put<TenantApiKey>(`/tenants/${tenantId}/api-keys/${apiKeyId}`, data),
};