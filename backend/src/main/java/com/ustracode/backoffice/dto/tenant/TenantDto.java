package com.ustracode.backoffice.dto.tenant;

import com.ustracode.backoffice.domain.entity.Tenant;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

public class TenantDto {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class CreateRequest {
        private String name;
        private String company;
        private String department;
        private String project;
        private String aiProvider;      // 기본 Provider (하위 호환)
        private String aiModel;         // 기본 Model (하위 호환)
        private String internalServerUrl;
        private List<TenantApiKeyRequest> apiKeys;  // ← 추가: 다건 등록
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateRequest {
        private String name;
        private String company;
        private String department;
        private String project;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
        private Boolean active;
        private List<TenantApiKeyRequest> apiKeys;  // ← 추가: 수정 시 재등록
    }

    @Getter
    @Builder
    public static class Response {
        private Long id;
        private String name;
        private String apiKey;
        private String company;
        private String department;
        private String project;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
        private Boolean active;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private List<TenantApiKeyDto> apiKeys;

        public static Response from(Tenant t) {
            return Response.builder()
                    .id(t.getId())
                    .name(t.getName())
                    .apiKey(t.getApiKey())
                    .company(t.getCompany())
                    .department(t.getDepartment())
                    .project(t.getProject())
                    .aiProvider(t.getAiProvider())
                    .aiModel(t.getAiModel())
                    .internalServerUrl(t.getInternalServerUrl())
                    .active(t.getActive())
                    .createdAt(t.getCreatedAt())
                    .updatedAt(t.getUpdatedAt())
                    .build();
        }

        public static Response withApiKeys(Tenant t, List<TenantApiKeyDto> apiKeys) {
            Response res = from(t);
            return Response.builder()
                    .id(res.id).name(res.name).apiKey(res.apiKey)
                    .company(res.company).department(res.department).project(res.project)
                    .aiProvider(res.aiProvider).aiModel(res.aiModel)
                    .internalServerUrl(res.internalServerUrl)
                    .active(res.active).createdAt(res.createdAt).updatedAt(res.updatedAt)
                    .apiKeys(apiKeys)
                    .build();
        }
    }
}