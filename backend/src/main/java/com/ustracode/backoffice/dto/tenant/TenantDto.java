package com.ustracode.backoffice.dto.tenant;

import com.ustracode.backoffice.domain.entity.Tenant;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

public class TenantDto {

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CreateRequest {
        private String name;
        private Long companyCodeId;
        private Long departmentCodeId;
        private Long projectCodeId;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
        private List<TenantApiKeyRequest> apiKeys;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UpdateRequest {
        private String name;
        private Long companyCodeId;
        private Long departmentCodeId;
        private Long projectCodeId;
        private String aiProvider;
        private String aiModel;
        private String internalServerUrl;
        private Boolean active;
    }

    @Getter @Builder
    public static class Response {
        private Long id;
        private String name;
        private String apiKey;
        // 조직 FK 기반
        private Long companyCodeId;
        private String company;       // codes.code
        private String companyName;   // codes.code_name
        private Long departmentCodeId;
        private String department;
        private String departmentName;
        private Long projectCodeId;
        private String project;
        private String projectName;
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
                    .companyCodeId(t.getCompanyCode() != null ? t.getCompanyCode().getId() : null)
                    .company(t.getCompanyCode() != null ? t.getCompanyCode().getCode() : null)
                    .companyName(t.getCompanyCode() != null ? t.getCompanyCode().getCodeName() : null)
                    .departmentCodeId(t.getDepartmentCode() != null ? t.getDepartmentCode().getId() : null)
                    .department(t.getDepartmentCode() != null ? t.getDepartmentCode().getCode() : null)
                    .departmentName(t.getDepartmentCode() != null ? t.getDepartmentCode().getCodeName() : null)
                    .projectCodeId(t.getProjectCode() != null ? t.getProjectCode().getId() : null)
                    .project(t.getProjectCode() != null ? t.getProjectCode().getCode() : null)
                    .projectName(t.getProjectCode() != null ? t.getProjectCode().getCodeName() : null)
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
                    .companyCodeId(res.companyCodeId).company(res.company).companyName(res.companyName)
                    .departmentCodeId(res.departmentCodeId).department(res.department).departmentName(res.departmentName)
                    .projectCodeId(res.projectCodeId).project(res.project).projectName(res.projectName)
                    .aiProvider(res.aiProvider).aiModel(res.aiModel)
                    .internalServerUrl(res.internalServerUrl)
                    .active(res.active).createdAt(res.createdAt).updatedAt(res.updatedAt)
                    .apiKeys(apiKeys)
                    .build();
        }
    }
}