package com.ustracode.backoffice.dto.code;

import com.ustracode.backoffice.domain.code.CodeRelation;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CodeRelationDto {

    private Long id;

    // Parent
    private Long parentCodeId;
    private String parentGroupCode;
    private String parentCode;
    private String parentGroupName;
    private String parentCodeName;

    // Child
    private Long childCodeId;
    private String childGroupCode;
    private String childCode;
    private String childGroupName;
    private String childCodeName;

    private LocalDateTime createdAt;

    public static CodeRelationDto from(CodeRelation relation) {
        return CodeRelationDto.builder()
                .id(relation.getId())
                // Parent
                .parentCodeId(relation.getParentCode().getId())
                .parentGroupCode(relation.getParentCode().getCodeGroup().getGroupCode())
                .parentCode(relation.getParentCode().getCode())
                .parentGroupName(relation.getParentCode().getCodeGroup().getGroupName())
                .parentCodeName(relation.getParentCode().getCodeName())
                // Child
                .childCodeId(relation.getChildCode().getId())
                .childGroupCode(relation.getChildCode().getCodeGroup().getGroupCode())
                .childCode(relation.getChildCode().getCode())
                .childGroupName(relation.getChildCode().getCodeGroup().getGroupName())
                .childCodeName(relation.getChildCode().getCodeName())
                .createdAt(relation.getCreatedAt())
                .build();
    }
}