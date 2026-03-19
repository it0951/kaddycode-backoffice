package com.ustracode.backoffice.dto.code;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodeRequest {
    private Long groupId;
    private String code;
    private String codeName;
    private String description;
    private Integer sortOrder;
    private Boolean active;
}