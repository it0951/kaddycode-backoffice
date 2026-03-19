package com.ustracode.backoffice.dto.request;

import com.ustracode.backoffice.domain.entity.User;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UserCreateRequest {
    private Long tenantId;
    private String email;
    private String password;
    private String name;
    private String company;
    private String department;
    private String project;
    private User.Role role;
    private boolean active = true;
}