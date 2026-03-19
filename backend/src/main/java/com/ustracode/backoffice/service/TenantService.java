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

        // 기본 Provider/Model: apiKeys 첫번째 항목 또는 기존 필드
        String defaultProvider = "OLLAMA";
        String defaultModel = "qwen2.5-coder:14b";
        if (req.getApiKeys() != null && !req.getApiKeys().isEmpty()) {
            defaultProvider = req.getApiKeys().get(0).getProvider();
            defaultModel = req.getApiKeys().get(0).getModel();
        } else if (req.getAiProvider() != null) {
            defaultProvider = req.getAiProvider();
            defaultModel = req.getAiModel();
        }

        Tenant tenant = Tenant.builder()
                .name(req.getName())
                .apiKey(apiKey)
                .company(req.getCompany())
                .department(req.getDepartment())
                .project(req.getProject())
                .aiProvider(defaultProvider)
                .aiModel(defaultModel)
                .internalServerUrl(req.getInternalServerUrl())
                .build();
        tenant = tenantRepository.save(tenant);

        // apiKeys 다건 저장
        if (req.getApiKeys() != null && !req.getApiKeys().isEmpty()) {
            final Tenant savedTenant = tenant;
            List<TenantApiKey> keys = req.getApiKeys().stream()
                    .map(k -> TenantApiKey.builder()
                            .tenant(savedTenant)
                            .provider(k.getProvider())
                            .apiKey(k.getApiKey())
                            .apiUrl(k.getApiUrl())
                            .model(k.getModel())
                            .active(k.getActive() != null ? k.getActive() : true)
                            .build())
                    .collect(Collectors.toList());
            tenantApiKeyRepository.saveAll(keys);
        }

        return TenantDto.Response.withApiKeys(tenant, getApiKeys(tenant.getId()));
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

        // provider + model 조합 중복 체크
        boolean exists = tenantApiKeyRepository
                .existsByTenantIdAndProviderAndModel(tenantId, req.getProvider(), req.getModel());
        if (exists) {
            throw new RuntimeException("이미 등록된 Provider+Model 조합입니다: "
                    + req.getProvider() + " / " + req.getModel());
        }

        TenantApiKey apiKey = TenantApiKey.builder()
                .tenant(tenant)
                .provider(req.getProvider())
                .apiKey(req.getApiKey())
                .apiUrl(req.getApiUrl())
                .model(req.getModel())
                .active(req.getActive() != null ? req.getActive() : true)
                .build();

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

    public TenantApiKeyDto updateApiKey(Long tenantId, Long apiKeyId, TenantApiKeyRequest req) {
        TenantApiKey key = tenantApiKeyRepository.findById(apiKeyId)
                .orElseThrow(() -> new RuntimeException("ApiKey not found: " + apiKeyId));
        if (!key.getTenant().getId().equals(tenantId)) {
            throw new RuntimeException("ApiKey does not belong to tenant: " + tenantId);
        }
        if (req.getApiKey() != null) key.setApiKey(req.getApiKey());
        if (req.getApiUrl() != null) key.setApiUrl(req.getApiUrl());
        if (req.getActive() != null) key.setActive(req.getActive());
        return TenantApiKeyDto.from(tenantApiKeyRepository.save(key));
    }
}