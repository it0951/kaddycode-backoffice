import api from './api';
import type { PageResult } from './types';

export type HistoryFilter = 'all' | 'slow' | 'cache' | 'error' | 'token';

export interface ChatHistoryItem {
    id: number; userId: string; tenantId: number;
    userMessage: string; assistantMessage: string; model: string;
    cacheHit: boolean; responseTimeMs: number | null; tokenCount: number | null;
    error: boolean; errorMessage: string | null; createdAt: string;
    // ── 26일차 추가 ──
    cachedQuestion: string | null;
    responseSource: string | null;
    provider: string | null;
    elapsedMs: number | null;
}
export interface HistoryStats {
    total: number; cacheHitCount: number; errorCount: number; cacheHitRate: number;
}
export interface PagedHistoryResponse {
    page: PageResult<ChatHistoryItem>;
    stats: HistoryStats;
}

export const historyApi = {
    getHistory: (tenantId: number, filter: HistoryFilter) =>
        api.get(`/history?tenantId=${tenantId}&filter=${filter}`).then(r => r.data),
    getHistoryPaged: (tenantId: number, filter: HistoryFilter, keyword: string, page: number, size: number): Promise<PagedHistoryResponse> =>
        api.get(`/history/paged?tenantId=${tenantId}&filter=${filter}&keyword=${encodeURIComponent(keyword)}&page=${page}&size=${size}`).then(r => r.data),
};