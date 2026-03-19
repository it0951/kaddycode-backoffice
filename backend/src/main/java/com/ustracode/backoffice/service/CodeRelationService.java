package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.code.CodeRelation;
import com.ustracode.backoffice.domain.code.CodeRelationRepository;
import com.ustracode.backoffice.repository.CodeGroupRepository;
import com.ustracode.backoffice.repository.CodeRepository;
import com.ustracode.backoffice.dto.code.CodeRelationDto;
import com.ustracode.backoffice.dto.code.CodeRelationRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CodeRelationService {

    private final CodeRelationRepository codeRelationRepository;
    private final CodeRepository codeRepository;
    private final CodeGroupRepository codeGroupRepository;

    // 전체 조회
    public List<CodeRelationDto> findAll() {
        return codeRelationRepository.findAll().stream()
                .map(r -> enrichDto(CodeRelationDto.from(r), r))
                .collect(Collectors.toList());
    }

    // 부모 기준 자식 목록
    public List<CodeRelationDto> findChildren(String parentGroupCode, String parentCode) {
        return codeRelationRepository
                .findByParentGroupCodeAndParentCode(parentGroupCode, parentCode)
                .stream()
                .map(r -> enrichDto(CodeRelationDto.from(r), r))
                .collect(Collectors.toList());
    }

    // 그룹 간 관계 목록 (예: COMPANY → DEPARTMENT)
    public List<CodeRelationDto> findByGroupRelation(String parentGroupCode, String childGroupCode) {
        return codeRelationRepository
                .findByParentGroupCodeAndChildGroupCode(parentGroupCode, childGroupCode)
                .stream()
                .map(r -> enrichDto(CodeRelationDto.from(r), r))
                .collect(Collectors.toList());
    }

    // 등록
    @Transactional
    public CodeRelationDto create(CodeRelationRequest request) {
        boolean exists = codeRelationRepository
                .existsByParentGroupCodeAndParentCodeAndChildGroupCodeAndChildCode(
                        request.getParentGroupCode(), request.getParentCode(),
                        request.getChildGroupCode(), request.getChildCode()
                );
        if (exists) {
            throw new IllegalArgumentException("이미 존재하는 관계입니다.");
        }

        CodeRelation relation = CodeRelation.builder()
                .parentGroupCode(request.getParentGroupCode())
                .parentCode(request.getParentCode())
                .childGroupCode(request.getChildGroupCode())
                .childCode(request.getChildCode())
                .build();

        return CodeRelationDto.from(codeRelationRepository.save(relation));
    }

    // 삭제
    @Transactional
    public void delete(Long id) {
        codeRelationRepository.deleteById(id);
    }

    // 코드명 enrichment (그룹명 + 코드명 채워넣기)
    private CodeRelationDto enrichDto(CodeRelationDto dto, CodeRelation relation) {
        // 그룹명 조회
        String parentGroupName = codeGroupRepository.findByGroupCode(relation.getParentGroupCode())
                .map(g -> g.getGroupName()).orElse(relation.getParentGroupCode());
        String childGroupName = codeGroupRepository.findByGroupCode(relation.getChildGroupCode())
                .map(g -> g.getGroupName()).orElse(relation.getChildGroupCode());

        // 코드명 조회 (groupCode → groupId 변환 후 검색)
        String parentCodeName = codeGroupRepository.findByGroupCode(relation.getParentGroupCode())
                .flatMap(g -> codeRepository.findByCodeGroupIdOrderBySortOrderAscIdAsc(g.getId())
                        .stream()
                        .filter(c -> c.getCode().equals(relation.getParentCode()))
                        .findFirst())
                .map(c -> c.getCodeName())
                .orElse(relation.getParentCode());

        String childCodeName = codeGroupRepository.findByGroupCode(relation.getChildGroupCode())
                .flatMap(g -> codeRepository.findByCodeGroupIdOrderBySortOrderAscIdAsc(g.getId())
                        .stream()
                        .filter(c -> c.getCode().equals(relation.getChildCode()))
                        .findFirst())
                .map(c -> c.getCodeName())
                .orElse(relation.getChildCode());

        return CodeRelationDto.builder()
                .id(dto.getId())
                .parentGroupCode(dto.getParentGroupCode())
                .parentCode(dto.getParentCode())
                .childGroupCode(dto.getChildGroupCode())
                .childCode(dto.getChildCode())
                .createdAt(dto.getCreatedAt())
                .parentGroupName(parentGroupName)
                .parentCodeName(parentCodeName)
                .childGroupName(childGroupName)
                .childCodeName(childCodeName)
                .build();
    }
}