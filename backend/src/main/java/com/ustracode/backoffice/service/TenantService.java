package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.Tenant;
import com.ustracode.backoffice.domain.entity.TenantApiKey;
import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.tenant.TenantApiKeyDto;
import com.ustracode.backoffice.dto.tenant.TenantApiKeyRequest;
import com.ustracode.backoffice.dto.tenant.TenantDto;
import com.ustracode.backoffice.repository.TenantApiKeyRepository;
import com.ustracode.backoffice.repository.TenantRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TenantService {

    private final TenantRepository tenantRepository;
    private final TenantApiKeyRepository tenantApiKeyRepository;

    // ── Tenant CRUD ───────────────────────────────────────────────

    public List<TenantDto.Response> findAll() {
        return tenantRepository.findAll().stream()
                .map(t -> TenantDto.Response.withApiKeys(t, getApiKeys(t.getId())))
                .collect(Collectors.toList());
    }

    public PageResponse<TenantDto.Response> findAllPaged(int page, int size, String keyword) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.from(
                tenantRepository.searchByKeyword(keyword, pageable)
                        .map(t -> TenantDto.Response.withApiKeys(t, getApiKeys(t.getId())))
        );
    }

    public TenantDto.Response findById(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        return TenantDto.Response.withApiKeys(tenant, getApiKeys(id));
    }

    public TenantDto.Response create(TenantDto.CreateRequest req) {
        if (tenantRepository.existsByName(req.getName())) {
            throw new RuntimeException("Tenant name already exists: " + req.getName());
        }
        String apiKey = "usk-" + UUID.randomUUID().toString().replace("-", "");
        Tenant tenant = Tenant.builder()
                .name(req.getName())
                .apiKey(apiKey)
                .company(req.getCompany())
                .department(req.getDepartment())
                .project(req.getProject())
                .aiProvider(req.getAiProvider() != null ? req.getAiProvider() : "OLLAMA")
                .aiModel(req.getAiModel() != null ? req.getAiModel() : "qwen2.5-coder:14b")
                .internalServerUrl(req.getInternalServerUrl())
                .build();
        return TenantDto.Response.from(tenantRepository.save(tenant));
    }

    public TenantDto.Response update(Long id, TenantDto.UpdateRequest req) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        if (req.getName() != null) tenant.setName(req.getName());
        if (req.getCompany() != null) tenant.setCompany(req.getCompany());
        if (req.getDepartment() != null) tenant.setDepartment(req.getDepartment());
        if (req.getProject() != null) tenant.setProject(req.getProject());
        if (req.getAiProvider() != null) tenant.setAiProvider(req.getAiProvider());
        if (req.getAiModel() != null) tenant.setAiModel(req.getAiModel());
        if (req.getInternalServerUrl() != null) tenant.setInternalServerUrl(req.getInternalServerUrl());
        if (req.getActive() != null) tenant.setActive(req.getActive());
        return TenantDto.Response.withApiKeys(tenantRepository.save(tenant), getApiKeys(id));
    }

    public TenantDto.Response regenerateApiKey(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        tenant.setApiKey("usk-" + UUID.randomUUID().toString().replace("-", ""));
        return TenantDto.Response.withApiKeys(tenantRepository.save(tenant), getApiKeys(id));
    }

    public void delete(Long id) {
        tenantApiKeyRepository.deleteByTenantId(id);
        tenantRepository.deleteById(id);
    }

    // ── TenantApiKey CRUD ─────────────────────────────────────────

    public List<TenantApiKeyDto> getApiKeys(Long tenantId) {
        return tenantApiKeyRepository.findByTenantIdOrderByProvider(tenantId)
                .stream().map(TenantApiKeyDto::from).collect(Collectors.toList());
    }

    public TenantApiKeyDto saveApiKey(Long tenantId, TenantApiKeyRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + tenantId));

        // 이미 존재하면 update, 없으면 create
        TenantApiKey apiKey = tenantApiKeyRepository
                .findByTenantIdAndProvider(tenantId, req.getProvider())
                .orElse(TenantApiKey.builder().tenant(tenant).provider(req.getProvider()).build());

        apiKey.setApiKey(req.getApiKey());
        apiKey.setApiUrl(req.getApiUrl());
        apiKey.setModel(req.getModel());    // ← 추가
        apiKey.setActive(req.getActive() != null ? req.getActive() : true);

        return TenantApiKeyDto.from(tenantApiKeyRepository.save(apiKey));
    }

    public void deleteApiKey(Long tenantId, Long apiKeyId) {
        TenantApiKey key = tenantApiKeyRepository.findById(apiKeyId)
                .orElseThrow(() -> new RuntimeException("ApiKey not found: " + apiKeyId));
        if (!key.getTenant().getId().equals(tenantId)) {
            throw new RuntimeException("ApiKey does not belong to tenant: " + tenantId);
        }
        tenantApiKeyRepository.delete(key);
    }
}