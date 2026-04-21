package com.kaddycode.backoffice.dto.response;

import com.kaddycode.backoffice.domain.entity.User;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class UserResponse {
    private Long id;
    private Long tenantId;
    private String tenantName;
    private String email;
    private String name;
    private String company;
    private String department;
    private String project;
    private String role;
    private boolean active;
    private boolean emailVerified;
    private String verificationCode;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static UserResponse from(User user) {
        return UserResponse.builder()
                .id(user.getId())
                .tenantId(user.getTenant() != null ? user.getTenant().getId() : null)
                .tenantName(user.getTenant() != null ? user.getTenant().getName() : null)
                .email(user.getEmail())
                .name(user.getName())
                .company(user.getCompany())
                .department(user.getDepartment())
                .project(user.getProject())
                .role(user.getRole().name())
                .active(user.isActive())
                .emailVerified(Boolean.TRUE.equals(user.getEmailVerified()))
                .verificationCode(user.getVerificationCode())
                .createdAt(user.getCreatedAt())
                .updatedAt(user.getUpdatedAt())
                .build();
    }
}