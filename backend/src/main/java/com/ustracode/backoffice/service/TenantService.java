package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.Code;
import com.ustracode.backoffice.domain.entity.Tenant;
import com.ustracode.backoffice.domain.entity.TenantApiKey;
import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.tenant.TenantApiKeyDto;
import com.ustracode.backoffice.dto.tenant.TenantApiKeyRequest;
import com.ustracode.backoffice.dto.tenant.TenantDto;
import com.ustracode.backoffice.repository.CodeRepository;
import com.ustracode.backoffice.repository.TenantApiKeyRepository;
import com.ustracode.backoffice.repository.TenantRepository;
import com.ustracode.backoffice.repository.UserRepository;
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
    private final CodeRepository codeRepository;
    private final UserRepository userRepository;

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

        // companyCode, departmentCode, projectCode FK 조회
        Code companyCode = req.getCompanyCodeId() != null
                ? codeRepository.findById(req.getCompanyCodeId()).orElse(null) : null;
        Code departmentCode = req.getDepartmentCodeId() != null
                ? codeRepository.findById(req.getDepartmentCodeId()).orElse(null) : null;
        Code projectCode = req.getProjectCodeId() != null
                ? codeRepository.findById(req.getProjectCodeId()).orElse(null) : null;

        // 기본 Provider/Model: apiKeys 첫번째 항목
        String defaultProvider = "OLLAMA";
        String defaultModel = "qwen2.5-coder:14b";
        if (req.getApiKeys() != null && !req.getApiKeys().isEmpty()) {
            defaultProvider = req.getApiKeys().get(0).getProvider();
            defaultModel = req.getApiKeys().get(0).getModel();
        }

        Tenant tenant = Tenant.builder()
                .name(req.getName())
                .apiKey(apiKey)
                .companyCode(companyCode)
                .departmentCode(departmentCode)
                .projectCode(projectCode)
                .aiProvider(defaultProvider)
                .aiModel(defaultModel)
                .internalServerUrl(req.getInternalServerUrl())
                .build();
        tenant = tenantRepository.save(tenant);

        // apiKeys 다건 저장
        if (req.getApiKeys() != null && !req.getApiKeys().isEmpty()) {
            final Tenant savedTenant = tenant;
            List<TenantApiKey> keys = req.getApiKeys().stream()
                    .map(k -> {
                        // providerCodeId 우선, null이면 provider 문자열로 fallback
                        Code providerCode = k.getProviderCodeId() != null
                                ? codeRepository.findById(k.getProviderCodeId())
                                .orElseThrow(() -> new RuntimeException("Provider code not found: " + k.getProviderCodeId()))
                                : codeRepository.findByGroupCodeAndCode("AI_PROVIDER", k.getProvider())
                                .orElseThrow(() -> new RuntimeException("Provider code not found: " + k.getProvider()));

                        // modelCodeId 우선, null이면 model 문자열로 fallback
                        Code modelCode = k.getModelCodeId() != null
                                ? codeRepository.findById(k.getModelCodeId())
                                .orElseThrow(() -> new RuntimeException("Model code not found: " + k.getModelCodeId()))
                                : codeRepository.findByGroupCodeAndCode("AI_MODEL", k.getModel())
                                .orElseThrow(() -> new RuntimeException("Model code not found: " + k.getModel()));

                        return TenantApiKey.builder()
                                .tenant(savedTenant)
                                .providerCode(providerCode)
                                .modelCode(modelCode)
                                .apiKey(k.getApiKey())
                                .apiUrl(k.getApiUrl())
                                .active(k.getActive() != null ? k.getActive() : true)
                                .build();
                    })
                    .collect(Collectors.toList());
            tenantApiKeyRepository.saveAll(keys);
        }

        return TenantDto.Response.withApiKeys(tenant, getApiKeys(tenant.getId()));
    }

    public TenantDto.Response update(Long id, TenantDto.UpdateRequest req) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        if (req.getName() != null) tenant.setName(req.getName());
        if (req.getCompanyCodeId() != null)
            tenant.setCompanyCode(codeRepository.findById(req.getCompanyCodeId()).orElse(null));
        if (req.getDepartmentCodeId() != null)
            tenant.setDepartmentCode(codeRepository.findById(req.getDepartmentCodeId()).orElse(null));
        if (req.getProjectCodeId() != null)
            tenant.setProjectCode(codeRepository.findById(req.getProjectCodeId()).orElse(null));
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
        return tenantApiKeyRepository.findByTenantIdOrderByProviderCodeId(tenantId)
                .stream().map(TenantApiKeyDto::from).collect(Collectors.toList());
    }

    public TenantApiKeyDto saveApiKey(Long tenantId, TenantApiKeyRequest req) {
        Tenant tenant = tenantRepository.findById(tenantId)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + tenantId));
        Code providerCode = codeRepository.findById(req.getProviderCodeId())
                .orElseThrow(() -> new RuntimeException("Provider code not found: " + req.getProviderCodeId()));
        Code modelCode = codeRepository.findById(req.getModelCodeId())
                .orElseThrow(() -> new RuntimeException("Model code not found: " + req.getModelCodeId()));

        if (tenantApiKeyRepository.existsByTenantIdAndProviderCodeIdAndModelCodeId(
                tenantId, req.getProviderCodeId(), req.getModelCodeId())) {
            throw new RuntimeException("이미 등록된 Provider+Model 조합입니다.");
        }

        TenantApiKey apiKey = TenantApiKey.builder()
                .tenant(tenant)
                .providerCode(providerCode)
                .modelCode(modelCode)
                .apiKey(req.getApiKey())
                .apiUrl(req.getApiUrl())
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

    @Transactional(readOnly = true)
    public TenantDto.Response verifyByApiKey(String apiKey, String email) {
        Tenant tenant = tenantRepository.findByApiKey(apiKey)
                .orElseThrow(() -> new RuntimeException("Invalid API Key"));

        if (email != null && !email.isBlank()) {
            boolean belongs = userRepository.existsByEmailAndTenant_Id(email, tenant.getId());
            if (!belongs) {
                throw new RuntimeException("User does not belong to this tenant");
            }
        }

        return TenantDto.Response.withApiKeys(tenant, getApiKeys(tenant.getId()));
    }
}