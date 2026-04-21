package com.kaddycode.backoffice.dto.tenant;

import com.kaddycode.backoffice.domain.entity.TenantApiKey;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TenantApiKeyDto {

    private Long id;
    private Long tenantId;
    private Long providerCodeId;
    private String provider;       // codes.code (예: OLLAMA)
    private String providerName;   // codes.code_name (예: Ollama)
    private Long modelCodeId;
    private String model;          // codes.code (예: qwen2.5-coder:14b)
    private String modelName;      // codes.code_name
    private String apiKey;
    private String apiUrl;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TenantApiKeyDto from(TenantApiKey key) {
        return TenantApiKeyDto.builder()
                .id(key.getId())
                .tenantId(key.getTenant().getId())
                .providerCodeId(key.getProviderCode().getId())
                .provider(key.getProviderCode().getCode())
                .providerName(key.getProviderCode().getCodeName())
                .modelCodeId(key.getModelCode().getId())
                .model(key.getModelCode().getCode())
                .modelName(key.getModelCode().getCodeName())
                .apiKey(key.getApiKey())
                .apiUrl(key.getApiUrl())
                .active(key.getActive())
                .createdAt(key.getCreatedAt())
                .updatedAt(key.getUpdatedAt())
                .build();
    }
}