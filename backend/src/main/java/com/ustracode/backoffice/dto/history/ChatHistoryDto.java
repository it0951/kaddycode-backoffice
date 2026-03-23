package com.ustracode.backoffice.dto.history;

import com.ustracode.backoffice.domain.entity.ChatHistory;
import com.ustracode.backoffice.dto.common.PageResponse;
import lombok.Builder;
import lombok.Getter;

import java.time.format.DateTimeFormatter;
import java.util.List;

public class ChatHistoryDto {

    @Getter
    @Builder
    public static class Response {
        private Long id;
        private String userId;
        private Long tenantId;
        private String userMessage;
        private String assistantMessage;
        private String model;
        private boolean cacheHit;
        private Long responseTimeMs;
        private Integer tokenCount;
        private boolean error;
        private String errorMessage;
        private String createdAt;
        // ── 26일차 추가 ──────────────────────────────────
        private String cachedQuestion;
        private String responseSource;
        private String provider;
        private Integer elapsedMs;
        // ─────────────────────────────────────────────────

        public static Response from(ChatHistory c) {
            return Response.builder()
                    .id(c.getId())
                    .userId(c.getUserId())
                    .tenantId(c.getTenantId())
                    .userMessage(c.getUserMessage())
                    .assistantMessage(c.getAssistantMessage())
                    .model(c.getModel())
                    .cacheHit(c.isCacheHit())
                    .responseTimeMs(c.getResponseTimeMs())
                    .tokenCount(c.getTokenCount())
                    .error(c.isError())
                    .errorMessage(c.getErrorMessage())
                    .createdAt(c.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")))
                    // ── 26일차 추가 ──────────────────────────────
                    .cachedQuestion(c.getCachedQuestion())
                    .responseSource(c.getResponseSource())
                    .provider(c.getProvider())
                    .elapsedMs(c.getElapsedMs())
                    // ─────────────────────────────────────────────
                    .build();
        }
    }

    @Getter
    @Builder
    public static class StatsResponse {
        private long total;
        private long cacheHitCount;
        private long errorCount;
        private double cacheHitRate;
    }

    @Getter
    @Builder
    public static class ListResponse {
        private List<Response> items;
        private StatsResponse stats;
    }

    @Getter
    @Builder
    public static class PagedResponse {
        private PageResponse<Response> page;
        private StatsResponse stats;
    }
}