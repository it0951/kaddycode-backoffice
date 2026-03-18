import api from './api';

export interface ChatHistoryItem {
    id: number;
    userId: string;
    tenantId: number;
    userMessage: string;
    assistantMessage: string;
    model: string;
    cacheHit: boolean;
    responseTimeMs: number | null;
    tokenCount: number | null;
    error: boolean;
    errorMessage: string | null;
    createdAt: string;
}

export interface HistoryStats {
    total: number;
    cacheHitCount: number;
    errorCount: number;
    cacheHitRate: number;
}

export interface HistoryResponse {
    items: ChatHistoryItem[];
    stats: HistoryStats;
}

export type HistoryFilter = 'all' | 'slow' | 'cache' | 'error' | 'token';

export const historyApi = {
    getHistory: (tenantId: number, filter: HistoryFilter = 'all') =>
        api.get<HistoryResponse>(`/history?tenantId=${tenantId}&filter=${filter}`).then(r => r.data),
};