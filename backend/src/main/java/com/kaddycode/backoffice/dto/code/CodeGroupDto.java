package com.kaddycode.backoffice.dto.code;

import com.kaddycode.backoffice.domain.entity.CodeGroup;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodeGroupDto {

    private Long id;
    private String groupCode;
    private String groupName;
    private String description;
    private Integer sortOrder;
    private Boolean active;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private List<CodeDto> codes;

    public static CodeGroupDto from(CodeGroup codeGroup) {
        return CodeGroupDto.builder()
                .id(codeGroup.getId())
                .groupCode(codeGroup.getGroupCode())
                .groupName(codeGroup.getGroupName())
                .description(codeGroup.getDescription())
                .sortOrder(codeGroup.getSortOrder())
                .active(codeGroup.getActive())
                .createdAt(codeGroup.getCreatedAt())
                .updatedAt(codeGroup.getUpdatedAt())
                .build();
    }

    public static CodeGroupDto withCodes(CodeGroup codeGroup) {
        CodeGroupDto dto = from(codeGroup);
        dto.setCodes(codeGroup.getCodes().stream()
                .map(CodeDto::from)
                .toList());
        return dto;
    }
}