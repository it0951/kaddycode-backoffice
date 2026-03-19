package com.ustracode.backoffice.dto.tenant;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TenantApiKeyRequest {
    private String provider;
    private String apiKey;
    private String apiUrl;
    private String model;       // ← 추가
    private Boolean active;
}