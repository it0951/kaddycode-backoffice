package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.Tenant;
import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.tenant.TenantDto;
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

    public List<TenantDto.Response> findAll() {
        return tenantRepository.findAll().stream()
                .map(TenantDto.Response::from)
                .collect(Collectors.toList());
    }

    public PageResponse<TenantDto.Response> findAllPaged(int page, int size, String keyword) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return PageResponse.from(
                tenantRepository.searchByKeyword(keyword, pageable)
                        .map(TenantDto.Response::from)
        );
    }

    public TenantDto.Response findById(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        return TenantDto.Response.from(tenant);
    }

    public TenantDto.Response create(TenantDto.CreateRequest req) {
        if (tenantRepository.existsByName(req.getName())) {
            throw new RuntimeException("Tenant name already exists: " + req.getName());
        }
        String apiKey = "usk-" + UUID.randomUUID().toString().replace("-", "");
        Tenant tenant = Tenant.builder()
                .name(req.getName())
                .apiKey(apiKey)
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
        if (req.getAiProvider() != null) tenant.setAiProvider(req.getAiProvider());
        if (req.getAiModel() != null) tenant.setAiModel(req.getAiModel());
        if (req.getInternalServerUrl() != null) tenant.setInternalServerUrl(req.getInternalServerUrl());
        if (req.getActive() != null) tenant.setActive(req.getActive());
        return TenantDto.Response.from(tenantRepository.save(tenant));
    }

    public TenantDto.Response regenerateApiKey(Long id) {
        Tenant tenant = tenantRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Tenant not found: " + id));
        tenant.setApiKey("usk-" + UUID.randomUUID().toString().replace("-", ""));
        return TenantDto.Response.from(tenantRepository.save(tenant));
    }

    public void delete(Long id) {
        tenantRepository.deleteById(id);
    }
}