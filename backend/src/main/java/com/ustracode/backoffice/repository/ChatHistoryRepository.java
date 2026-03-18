package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.ChatHistory;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {

    // 전체 조회 (최신순)
    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId ORDER BY c.createdAt DESC")
    List<ChatHistory> findByTenantId(@Param("tenantId") Long tenantId, Pageable pageable);

    // 오래 걸린 것
    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.responseTimeMs IS NOT NULL AND c.error = false ORDER BY c.responseTimeMs DESC")
    List<ChatHistory> findSlowQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    // 자주 조회된 것 (캐시 히트)
    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.cacheHit = true ORDER BY c.createdAt DESC")
    List<ChatHistory> findCacheHitQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    // 오류 발생한 것
    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.error = true ORDER BY c.createdAt DESC")
    List<ChatHistory> findErrorQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    // 큰 토큰 사용한 것
    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.tokenCount IS NOT NULL ORDER BY c.tokenCount DESC")
    List<ChatHistory> findHighTokenQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    // 통계
    long countByTenantId(Long tenantId);
    long countByTenantIdAndCacheHitTrue(Long tenantId);
    long countByTenantIdAndErrorTrue(Long tenantId);
}