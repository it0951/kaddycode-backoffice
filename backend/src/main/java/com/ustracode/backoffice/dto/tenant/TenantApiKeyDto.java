package com.ustracode.backoffice.dto.tenant;

import com.ustracode.backoffice.domain.entity.TenantApiKey;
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
    private String provider;
    private String apiKey;
    private String apiUrl;
    private String model;       // ← 추가
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TenantApiKeyDto from(TenantApiKey key) {
        return TenantApiKeyDto.builder()
                .id(key.getId())
                .tenantId(key.getTenant().getId())
                .provider(key.getProvider())
                .apiKey(key.getApiKey())
                .apiUrl(key.getApiUrl())
                .model(key.getModel())              // ← 추가
                .active(key.getActive())
                .createdAt(key.getCreatedAt())
                .updatedAt(key.getUpdatedAt())
                .build();
    }
}