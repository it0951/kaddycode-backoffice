import api from './api';
import type { PageResult } from './types';

export interface MaskingRule {
    id: number; name: string; pattern: string; replacement: string;
    description: string; enabled: boolean; priority: number; ruleType: 'AUTO' | 'CUSTOM';
}
export interface MaskingRuleRequest {
    name: string; pattern: string; replacement: string; description: string;
    enabled: boolean; priority: number; ruleType: 'AUTO' | 'CUSTOM';
}

const maskingApi = {
    getAllRules: (): Promise<MaskingRule[]> => api.get('/masking/rules').then(r => r.data),
    getRulesPaged: (page: number, size: number, keyword: string, ruleType: string, enabled?: boolean | null): Promise<PageResult<MaskingRule>> => {
        const params = new URLSearchParams({ page: String(page), size: String(size), keyword, ruleType });
        if (enabled !== null && enabled !== undefined) params.set('enabled', String(enabled));
        return api.get(`/masking/rules/paged?${params}`).then(r => r.data);
    },
    createRule: (data: MaskingRuleRequest): Promise<MaskingRule> => api.post('/masking/rules', data).then(r => r.data),
    updateRule: (id: number, data: MaskingRuleRequest): Promise<MaskingRule> => api.put(`/masking/rules/${id}`, data).then(r => r.data),
    deleteRule: (id: number): Promise<void> => api.delete(`/masking/rules/${id}`).then(r => r.data),
    toggleRule: (id: number): Promise<MaskingRule> => api.patch(`/masking/rules/${id}/toggle`).then(r => r.data),
    testMasking: (text: string) => api.post('/masking/test', { text }).then(r => r.data),
};
export default maskingApi;