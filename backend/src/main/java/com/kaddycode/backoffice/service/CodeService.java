package com.kaddycode.backoffice.service;

import com.kaddycode.backoffice.domain.code.CodeRelationRepository;
import com.kaddycode.backoffice.domain.entity.Code;
import com.kaddycode.backoffice.domain.entity.CodeGroup;
import com.kaddycode.backoffice.dto.code.CodeDto;
import com.kaddycode.backoffice.dto.code.CodeRequest;
import com.kaddycode.backoffice.repository.CodeGroupRepository;
import com.kaddycode.backoffice.repository.CodeRepository;
import com.kaddycode.backoffice.repository.TenantApiKeyRepository;
import com.kaddycode.backoffice.repository.TenantRepository;


import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CodeService {

    private final CodeRepository codeRepository;
    private final CodeGroupRepository codeGroupRepository;
    private final TenantApiKeyRepository tenantApiKeyRepository;
    private final TenantRepository tenantRepository;
    private final CodeRelationRepository codeRelationRepository;

    public List<CodeDto> getByGroupId(Long groupId, String keyword) {
        CodeGroup group = codeGroupRepository.findById(groupId).orElseThrow();
        if ("AI_MODEL".equals(group.getGroupCode())) {
            return codeRepository
                    .searchByGroupIdAndKeywordWithProviderOrder(groupId, keyword)
                    .stream().map(CodeDto::from).toList();
        }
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
                .code(request.getCode())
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

        String groupCode = code.getCodeGroup().getGroupCode();
        boolean oldActive = code.getActive();
        boolean newActive = request.getActive() != null ? request.getActive() : oldActive;
        boolean activeChanged = oldActive != newActive;

        code.setCodeName(request.getCodeName());
        code.setDescription(request.getDescription());
        code.setSortOrder(request.getSortOrder() != null ? request.getSortOrder() : code.getSortOrder());
        code.setActive(newActive);
        codeRepository.save(code);

        // 활성 여부 변경 시만 동기화 (코드값 변경 불가 - UI disabled)
        if (activeChanged) {
            syncOnActiveChange(groupCode, code.getId(), newActive);
        }

        return CodeDto.from(code);
    }

    @Transactional
    public void delete(Long id) {
        Code code = codeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("코드를 찾을 수 없습니다: " + id));

        String groupCode = code.getCodeGroup().getGroupCode();

        // 연관 테이블 동기화 먼저
        syncOnDelete(code.getId(), groupCode);

        codeRepository.deleteById(id);
    }

    // ── 동기화 헬퍼 (FK 기반) ─────────────────────────────────────────

    private void syncOnActiveChange(String groupCode, Long codeId, boolean active) {
        switch (groupCode) {
            case "AI_PROVIDER" -> {
                int cnt = tenantApiKeyRepository.updateActiveByProviderCodeId(codeId, active);
                log.info("[CodeSync] AI_PROVIDER 활성변경: codeId={} → {}, tenant_api_keys {}건", codeId, active, cnt);
            }
            case "AI_MODEL" -> {
                int cnt = tenantApiKeyRepository.updateActiveByModelCodeId(codeId, active);
                log.info("[CodeSync] AI_MODEL 활성변경: codeId={} → {}, tenant_api_keys {}건", codeId, active, cnt);
            }
        }
    }

    private void syncOnDelete(Long codeId, String groupCode) {
        switch (groupCode) {
            case "AI_PROVIDER" -> {
                int k = tenantApiKeyRepository.deleteByProviderCodeId(codeId);
                codeRelationRepository.deleteByParentCodeId(codeId);
                log.info("[CodeSync] AI_PROVIDER 삭제: codeId={}, apiKeys {}건, relations 삭제", codeId, k);
            }
            case "AI_MODEL" -> {
                int k = tenantApiKeyRepository.deleteByModelCodeId(codeId);
                codeRelationRepository.deleteByChildCodeId(codeId);
                log.info("[CodeSync] AI_MODEL 삭제: codeId={}, apiKeys {}건, relations 삭제", codeId, k);
            }
            case "COMPANY" -> {
                tenantRepository.clearCompanyCodeId(codeId);
                codeRelationRepository.deleteByParentCodeId(codeId);
                log.info("[CodeSync] COMPANY 삭제: codeId={}, relations 삭제", codeId);
            }
            case "DEPARTMENT" -> {
                tenantRepository.clearDepartmentCodeId(codeId);
                codeRelationRepository.deleteByParentCodeId(codeId);
                codeRelationRepository.deleteByChildCodeId(codeId);
                log.info("[CodeSync] DEPARTMENT 삭제: codeId={}, relations 삭제", codeId);
            }
            case "PROJECT" -> {
                tenantRepository.clearProjectCodeId(codeId);
                codeRelationRepository.deleteByChildCodeId(codeId);
                log.info("[CodeSync] PROJECT 삭제: codeId={}, relations 삭제", codeId);
            }
        }
    }
}