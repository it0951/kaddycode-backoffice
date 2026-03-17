package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.Tenant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {
    Optional<Tenant> findByApiKey(String apiKey);
    Optional<Tenant> findByName(String name);
    boolean existsByName(String name);
    boolean existsByApiKey(String apiKey);
}