package com.kaddycode.backoffice.repository;

import com.kaddycode.backoffice.domain.entity.Tenant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface TenantRepository extends JpaRepository<Tenant, Long> {

    Optional<Tenant> findByApiKey(String apiKey);
    Optional<Tenant> findByName(String name);
    boolean existsByName(String name);
    boolean existsByApiKey(String apiKey);

    @Query("SELECT t FROM Tenant t WHERE " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(t.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.aiProvider) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(t.aiModel) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Tenant> searchByKeyword(@Param("keyword") String keyword, Pageable pageable);

    // 이메일 인증 후 Tenant 자동 연결용
    @Query("SELECT t FROM Tenant t WHERE " +
            "t.companyCode.code = :company AND " +
            "t.departmentCode.code = :department AND " +
            "t.projectCode.code = :project")
    Optional<Tenant> findByCompanyCodeAndDepartmentCodeAndProjectCode(
            @Param("company") String company,
            @Param("department") String department,
            @Param("project") String project);

    @Modifying
    @Query("UPDATE Tenant t SET t.companyCode = NULL WHERE t.companyCode.id = :codeId")
    int clearCompanyCodeId(@Param("codeId") Long codeId);

    @Modifying
    @Query("UPDATE Tenant t SET t.departmentCode = NULL WHERE t.departmentCode.id = :codeId")
    int clearDepartmentCodeId(@Param("codeId") Long codeId);

    @Modifying
    @Query("UPDATE Tenant t SET t.projectCode = NULL WHERE t.projectCode.id = :codeId")
    int clearProjectCodeId(@Param("codeId") Long codeId);
}