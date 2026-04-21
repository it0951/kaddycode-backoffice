package com.kaddycode.backoffice.repository;

import com.kaddycode.backoffice.domain.entity.Code;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CodeRepository extends JpaRepository<Code, Long> {

    List<Code> findByCodeGroupIdOrderBySortOrderAscIdAsc(Long groupId);

    boolean existsByCodeGroupIdAndCode(Long groupId, String code);

    @Query("SELECT c FROM Code c WHERE c.codeGroup.id = :groupId AND " +
            "(:keyword IS NULL OR c.code LIKE %:keyword% OR c.codeName LIKE %:keyword%) " +
            "ORDER BY c.sortOrder ASC, c.id ASC")
    List<Code> searchByGroupIdAndKeyword(@Param("groupId") Long groupId,
                                         @Param("keyword") String keyword);

    @Query("SELECT c FROM Code c " +
            "LEFT JOIN CodeRelation cr ON cr.childCode.id = c.id " +
            "LEFT JOIN Code p ON p.id = cr.parentCode.id " +
            "WHERE c.codeGroup.id = :groupId AND " +
            "(:keyword IS NULL OR c.code LIKE %:keyword% OR c.codeName LIKE %:keyword%) " +
            "ORDER BY p.sortOrder ASC, c.sortOrder ASC, c.id ASC")
    List<Code> searchByGroupIdAndKeywordWithProviderOrder(
            @Param("groupId") Long groupId,
            @Param("keyword") String keyword);

    // groupCode + code 문자열로 Code 조회 (provider/model 문자열 fallback용)
    @Query("SELECT c FROM Code c WHERE c.codeGroup.groupCode = :groupCode AND c.code = :code")
    Optional<Code> findByGroupCodeAndCode(@Param("groupCode") String groupCode,
                                          @Param("code") String code);
}