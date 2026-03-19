package com.ustracode.backoffice.dto.code;

import com.ustracode.backoffice.domain.code.CodeRelation;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class CodeRelationDto {

    private Long id;
    private String parentGroupCode;
    private String parentCode;
    private String childGroupCode;
    private String childCode;
    private LocalDateTime createdAt;

    // 화면 표시용 (조인 없이 프론트에서 활용)
    private String parentGroupName;
    private String parentCodeName;
    private String childGroupName;
    private String childCodeName;

    public static CodeRelationDto from(CodeRelation relation) {
        return CodeRelationDto.builder()
                .id(relation.getId())
                .parentGroupCode(relation.getParentGroupCode())
                .parentCode(relation.getParentCode())
                .childGroupCode(relation.getChildGroupCode())
                .childCode(relation.getChildCode())
                .createdAt(relation.getCreatedAt())
                .build();
    }
}