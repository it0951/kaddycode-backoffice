package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.Tenant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {
    Optional<Tenant> findByApiKey(String apiKey);
    Optional<Tenant> findByName(String name);
    boolean existsByName(String name);
    boolean existsByApiKey(String apiKey);
    Optional<Tenant> findByCompanyAndDepartmentAndProject(
            String company, String department, String project);

    @Query("SELECT t FROM Tenant t WHERE " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(t.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.aiProvider) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.aiModel) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Tenant> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);
}