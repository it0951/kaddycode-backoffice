package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.Code;
import com.ustracode.backoffice.domain.entity.CodeGroup;
import com.ustracode.backoffice.dto.code.CodeDto;
import com.ustracode.backoffice.dto.code.CodeRequest;
import com.ustracode.backoffice.repository.CodeGroupRepository;
import com.ustracode.backoffice.repository.CodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CodeService {

    private final CodeRepository codeRepository;
    private final CodeGroupRepository codeGroupRepository;

    public List<CodeDto> getByGroupId(Long groupId, String keyword) {
        List<Code> codes = (keyword != null && !keyword.isBlank())
                ? codeRepository.searchByGroupIdAndKeyword(groupId, keyword)
                : codeRepository.findByCodeGroupIdOrderBySortOrderAscIdAsc(groupId);
        return codes.stream().map(CodeDto::from).toList();
    }

    public CodeDto getById(Long id) {
        Code code = codeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("코드를 찾을 수 없습니다: " + id));
        return CodeDto.from(code);
    }

    @Transactional
    public CodeDto create(CodeRequest request) {
        CodeGroup group = codeGroupRepository.findById(request.getGroupId())
                .orElseThrow(() -> new RuntimeException("코드그룹을 찾을 수 없습니다: " + request.getGroupId()));
        if (codeRepository.existsByCodeGroupIdAndCode(request.getGroupId(), request.getCode())) {
            throw new RuntimeException("이미 존재하는 코드입니다: " + request.getCode());
        }
        Code code = Code.builder()
                .codeGroup(group)
                .code(request.getCode().toUpperCase())
                .codeName(request.getCodeName())
                .description(request.getDescription())
                .sortOrder(request.getSortOrder() != null ? request.getSortOrder() : 0)
                .active(request.getActive() != null ? request.getActive() : true)
                .build();
        return CodeDto.from(codeRepository.save(code));
    }

    @Transactional
    public CodeDto update(Long id, CodeRequest request) {
        Code code = codeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("코드를 찾을 수 없습니다: " + id));
        code.setCodeName(request.getCodeName());
        code.setDescription(request.getDescription());
        code.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : code.getSortOrder());
        code.setActive(request.getActive() != null ? request.getActive() : code.getActive());
        return CodeDto.from(codeRepository.save(code));
    }

    @Transactional
    public void delete(Long id) {
        codeRepository.deleteById(id);
    }
}