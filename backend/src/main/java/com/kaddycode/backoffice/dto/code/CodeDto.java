package com.kaddycode.backoffice.dto.code;

import com.kaddycode.backoffice.domain.entity.Code;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodeDto {

    private Long id;
    private Long groupId;
    private String groupCode;
    private String code;
    private String codeName;
    private String description;
    private Integer sortOrder;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static CodeDto from(Code code) {
        return CodeDto.builder()
                .id(code.getId())
                .groupId(code.getCodeGroup().getId())
                .groupCode(code.getCodeGroup().getGroupCode())
                .code(code.getCode())
                .codeName(code.getCodeName())
                .description(code.getDescription())
                .sortOrder(code.getSortOrder())
                .active(code.getActive())
                .createdAt(code.getCreatedAt())
                .updatedAt(code.getUpdatedAt())
                .build();
    }
}