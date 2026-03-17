package com.ustracode.backoffice.dto.tenant;

import com.ustracode.backoffice.domain.entity.Tenant;
import lombok.*;

import java.time.LocalDateTime;

public class TenantDto {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateRequest {
        private String name;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateRequest {
        private String name;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
        private Boolean active;
    }

    @Getter
    @Builder
    public static class Response {
        private Long id;
        private String name;
        private String apiKey;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public static Response from(Tenant t) {
            return Response.builder()
                    .id(t.getId())
                    .name(t.getName())
                    .apiKey(t.getApiKey())
                    .aiProvider(t.getAiProvider())
                    .aiModel(t.getAiModel())
                    .internalServerUrl(t.getInternalServerUrl())
                    .active(t.getActive())
                    .createdAt(t.getCreatedAt())
                    .updatedAt(t.getUpdatedAt())
                    .build();
        }
    }
}