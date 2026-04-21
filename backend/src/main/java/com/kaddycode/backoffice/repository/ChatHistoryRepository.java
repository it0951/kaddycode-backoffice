package com.kaddycode.backoffice.repository;

import com.kaddycode.backoffice.domain.entity.ChatHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId ORDER BY c.createdAt DESC")
    List<ChatHistory> findByTenantId(@Param("tenantId") Long tenantId, Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.responseTimeMs IS NOT NULL AND c.error = false ORDER BY c.responseTimeMs DESC")
    List<ChatHistory> findSlowQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.cacheHit = true ORDER BY c.createdAt DESC")
    List<ChatHistory> findCacheHitQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.error = true ORDER BY c.createdAt DESC")
    List<ChatHistory> findErrorQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.tokenCount IS NOT NULL ORDER BY c.tokenCount DESC")
    List<ChatHistory> findHighTokenQueries(@Param("tenantId") Long tenantId, Pageable pageable);

    // 페이징 + 키워드 검색
    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(c.userMessage) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(c.model) LIKE LOWER(CONCAT('%', :keyword, '%')))" +
            "ORDER BY c.createdAt DESC")
    Page<ChatHistory> searchAll(@Param("tenantId") Long tenantId,
                                @Param("keyword") String keyword,
                                Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.responseTimeMs IS NOT NULL AND c.error = false AND " +
            "(:keyword IS NULL OR :keyword = '' OR LOWER(c.userMessage) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY c.responseTimeMs DESC")
    Page<ChatHistory> searchSlow(@Param("tenantId") Long tenantId,
                                 @Param("keyword") String keyword,
                                 Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.cacheHit = true AND " +
            "(:keyword IS NULL OR :keyword = '' OR LOWER(c.userMessage) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY c.createdAt DESC")
    Page<ChatHistory> searchCache(@Param("tenantId") Long tenantId,
                                  @Param("keyword") String keyword,
                                  Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.error = true AND " +
            "(:keyword IS NULL OR :keyword = '' OR LOWER(c.userMessage) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY c.createdAt DESC")
    Page<ChatHistory> searchError(@Param("tenantId") Long tenantId,
                                  @Param("keyword") String keyword,
                                  Pageable pageable);

    @Query("SELECT c FROM ChatHistory c WHERE c.tenantId = :tenantId AND c.tokenCount IS NOT NULL AND " +
            "(:keyword IS NULL OR :keyword = '' OR LOWER(c.userMessage) LIKE LOWER(CONCAT('%', :keyword, '%'))) " +
            "ORDER BY c.tokenCount DESC")
    Page<ChatHistory> searchToken(@Param("tenantId") Long tenantId,
                                  @Param("keyword") String keyword,
                                  Pageable pageable);

    long countByTenantId(Long tenantId);
    long countByTenantIdAndCacheHitTrue(Long tenantId);
    long countByTenantIdAndErrorTrue(Long tenantId);
}