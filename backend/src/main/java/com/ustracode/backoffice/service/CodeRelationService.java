package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.code.CodeRelation;
import com.ustracode.backoffice.domain.code.CodeRelationRepository;
import com.ustracode.backoffice.domain.entity.Code;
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

    public List<CodeRelationDto> findAll() {
        return codeRelationRepository.findAll().stream()
                .map(CodeRelationDto::from)
                .collect(Collectors.toList());
    }

    // 부모 기준 자식 목록 (parentCodeId로 조회)
    public List<CodeRelationDto> findChildren(Long parentCodeId) {
        return codeRelationRepository
                .findByParentCodeId(parentCodeId)
                .stream()
                .map(CodeRelationDto::from)
                .collect(Collectors.toList());
    }

    // 그룹 간 관계 목록 (예: COMPANY → DEPARTMENT)
    public List<CodeRelationDto> findByGroupRelation(String parentGroupCode, String childGroupCode) {
        return codeRelationRepository
                .findByParentGroupCodeAndChildGroupCode(parentGroupCode, childGroupCode)
                .stream()
                .map(CodeRelationDto::from)
                .collect(Collectors.toList());
    }

    // 등록
    @Transactional
    public CodeRelationDto create(CodeRelationRequest request) {
        Code parentCode = codeRepository.findById(request.getParentCodeId())
                .orElseThrow(() -> new IllegalArgumentException("부모 코드를 찾을 수 없습니다: " + request.getParentCodeId()));
        Code childCode = codeRepository.findById(request.getChildCodeId())
                .orElseThrow(() -> new IllegalArgumentException("자식 코드를 찾을 수 없습니다: " + request.getChildCodeId()));

        if (codeRelationRepository.existsByParentCodeIdAndChildCodeId(
                request.getParentCodeId(), request.getChildCodeId())) {
            throw new IllegalArgumentException("이미 존재하는 관계입니다.");
        }

        CodeRelation relation = CodeRelation.builder()
                .parentCode(parentCode)
                .childCode(childCode)
                .build();

        return CodeRelationDto.from(codeRelationRepository.save(relation));
    }

    // 삭제
    @Transactional
    public void delete(Long id) {
        codeRelationRepository.deleteById(id);
    }
}