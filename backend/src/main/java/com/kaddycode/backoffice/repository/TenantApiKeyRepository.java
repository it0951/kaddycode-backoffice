package com.kaddycode.backoffice.repository;

import com.kaddycode.backoffice.domain.entity.TenantApiKey;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TenantApiKeyRepository extends JpaRepository<TenantApiKey, Long> {

    List<TenantApiKey> findByTenantIdOrderByProviderCodeId(Long tenantId);

    Optional<TenantApiKey> findByTenantIdAndProviderCodeId(Long tenantId, Long providerCodeId);

    boolean existsByTenantIdAndProviderCodeIdAndModelCodeId(
            Long tenantId, Long providerCodeId, Long modelCodeId);

    void deleteByTenantId(Long tenantId);

    // 활성 여부 동기화 (codes.id 기준)
    @Modifying
    @Query("UPDATE TenantApiKey k SET k.active = :active WHERE k.providerCode.id = :providerCodeId")
    int updateActiveByProviderCodeId(@Param("providerCodeId") Long providerCodeId,
                                     @Param("active") boolean active);

    @Modifying
    @Query("UPDATE TenantApiKey k SET k.active = :active WHERE k.modelCode.id = :modelCodeId")
    int updateActiveByModelCodeId(@Param("modelCodeId") Long modelCodeId,
                                  @Param("active") boolean active);

    // provider/model 코드 삭제 시 연쇄 삭제
    @Modifying
    @Query("DELETE FROM TenantApiKey k WHERE k.providerCode.id = :providerCodeId")
    int deleteByProviderCodeId(@Param("providerCodeId") Long providerCodeId);

    @Modifying
    @Query("DELETE FROM TenantApiKey k WHERE k.modelCode.id = :modelCodeId")
    int deleteByModelCodeId(@Param("modelCodeId") Long modelCodeId);
}