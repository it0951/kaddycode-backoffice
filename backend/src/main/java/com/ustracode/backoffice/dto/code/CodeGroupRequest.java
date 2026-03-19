package com.ustracode.backoffice.dto.code;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodeGroupRequest {
    private String groupCode;
    private String groupName;
    private String description;
    private Integer sortOrder;
    private Boolean active;
}