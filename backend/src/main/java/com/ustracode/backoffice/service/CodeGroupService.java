package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.CodeGroup;
import com.ustracode.backoffice.dto.code.CodeGroupDto;
import com.ustracode.backoffice.dto.code.CodeGroupRequest;
import com.ustracode.backoffice.repository.CodeGroupRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CodeGroupService {

    private final CodeGroupRepository codeGroupRepository;

    public List<CodeGroupDto> getAll(String keyword) {
        List<CodeGroup> groups = (keyword != null && !keyword.isBlank())
                ? codeGroupRepository.searchByKeyword(keyword)
                : codeGroupRepository.findAllByOrderBySortOrderAscIdAsc();
        return groups.stream().map(CodeGroupDto::from).toList();
    }

    public CodeGroupDto getById(Long id) {
        CodeGroup group = codeGroupRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("코드그룹을 찾을 수 없습니다: " + id));
        return CodeGroupDto.withCodes(group);
    }

    @Transactional
    public CodeGroupDto create(CodeGroupRequest request) {
        if (codeGroupRepository.existsByGroupCode(request.getGroupCode())) {
            throw new RuntimeException("이미 존재하는 그룹코드입니다: " + request.getGroupCode());
        }
        CodeGroup group = CodeGroup.builder()
                .groupCode(request.getGroupCode().toUpperCase())
                .groupName(request.getGroupName())
                .description(request.getDescription())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .active(request.getActive() != null ? request.getActive() : true)
                .build();
        return CodeGroupDto.from(codeGroupRepository.save(group));
    }

    @Transactional
    public CodeGroupDto update(Long id, CodeGroupRequest request) {
        CodeGroup group = codeGroupRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("코드그룹을 찾을 수 없습니다: " + id));
        group.setGroupName(request.getGroupName());
        group.setDescription(request.getDescription());
        group.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : group.getSortOrder());
        group.setActive(request.getActive() != null ? request.getActive() : group.getActive());
        return CodeGroupDto.from(codeGroupRepository.save(group));
    }

    @Transactional
    public void delete(Long id) {
        codeGroupRepository.deleteById(id);
    }
}