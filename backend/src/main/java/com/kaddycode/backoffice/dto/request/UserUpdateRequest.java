package com.kaddycode.backoffice.dto.request;

import com.kaddycode.backoffice.domain.entity.User;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserUpdateRequest {
    private Long tenantId;
    private String name;
    private String company;
    private String department;
    private String project;
    private User.Role role;
    private Boolean active;
}