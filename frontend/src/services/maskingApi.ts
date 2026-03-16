import api from './api';

export interface MaskingRule {
    id: number;
    name: string;
    pattern: string;
    replacement: string;
    description?: string;
    enabled: boolean;
    priority: number;
    ruleType: 'AUTO' | 'CUSTOM';
    createdAt: string;
    updatedAt: string;
}

export interface MaskingRuleRequest {
    name: string;
    pattern: string;
    replacement: string;
    description?: string;
    enabled: boolean;
    priority: number;
    ruleType: 'AUTO' | 'CUSTOM';
}

export interface MaskingTestResponse {
    original: string;
    masked: string;
    appliedRules: number;
}

const maskingApi = {
    getAllRules: () =>
        api.get<MaskingRule[]>('/masking/rules').then(r => r.data),
    createRule: (data: MaskingRuleRequest) =>
        api.post<MaskingRule>('/masking/rules', data).then(r => r.data),
    updateRule: (id: number, data: MaskingRuleRequest) =>
        api.put<MaskingRule>(`/masking/rules/${id}`, data).then(r => r.data),
    deleteRule: (id: number) =>
        api.delete(`/masking/rules/${id}`),
    toggleRule: (id: number) =>
        api.patch<MaskingRule>(`/masking/rules/${id}/toggle`).then(r => r.data),
    testMasking: (text: string) =>
        api.post<MaskingTestResponse>('/masking/test', { text }).then(r => r.data),
    initDefaults: () =>
        api.post('/masking/rules/init-defaults'),
};

export default maskingApi;