import api from './api';
import type { PageResult } from './types';

export interface User {
    id: number;
    tenantId: number | null;
    tenantName: string | null;
    email: string;
    name: string;
    company: string | null;
    department?: string;
    project: string | null;
    role: string;
    active: boolean;
    emailVerified: boolean;        // ← 추가
    verificationCode?: string;     // ← 추가
    createdAt: string;
    updatedAt: string;
}

export interface CreateUserRequest {
    tenantId?: number;
    email: string;
    password: string;
    name: string;
    company?: string;
    department?: string;
    project?: string;
    role: string;
    active: boolean;
}

export interface UpdateUserRequest {
    tenantId?: number;
    name?: string;
    company?: string;
    department?: string;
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
    // 인증코드 발급
    issueVerificationCode: (id: number) =>
        api.post<User>(`/users/${id}/verification-code`),

    // 인증코드 검증 (public)
    verifyEmail: (email: string, code: string) =>
        api.post<{ role: string; message?: string }>('/users/verify-email', { email, code }),

    // 인증 완료 후 테넌트 키 이메일 발송 (USER용)
    sendTenantKey: (email: string) =>
        api.post<{ tenantApiKey: string; message?: string }>('/users/send-tenant-key', { email }),

    // 신규 사용자 인증코드 요청 (도메인 기반 자동 등록)
    requestVerification: (email: string) =>
        api.post<{ verificationCode: string; company: string; department: string; project: string; message: string }>(
            '/users/request-verification', { email }
        ),
};

