package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.TenantApiKey;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface TenantApiKeyRepository extends JpaRepository<TenantApiKey, Long> {

    List<TenantApiKey> findByTenantIdOrderByProvider(Long tenantId);

    Optional<TenantApiKey> findByTenantIdAndProvider(Long tenantId, String provider);

    boolean existsByTenantIdAndProvider(Long tenantId, String provider);

    void deleteByTenantId(Long tenantId);
}