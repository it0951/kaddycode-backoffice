package com.kaddycode.backoffice.dto.tenant;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class TenantApiKeyRequest {
    private Long providerCodeId;
    private Long modelCodeId;
    private String provider;   // 하위 호환용 (읽기 전용, 사용 안 함)
    private String model;      // 하위 호환용 (읽기 전용, 사용 안 함)
    private String apiKey;
    private String apiUrl;
    private Boolean active;
}