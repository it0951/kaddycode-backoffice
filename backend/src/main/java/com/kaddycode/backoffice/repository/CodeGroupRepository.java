package com.kaddycode.backoffice.repository;

import com.kaddycode.backoffice.domain.entity.CodeGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CodeGroupRepository extends JpaRepository<CodeGroup, Long> {

    List<CodeGroup> findAllByOrderBySortOrderAscIdAsc();

    boolean existsByGroupCode(String groupCode);

    Optional<CodeGroup> findByGroupCode(String groupCode);  // ← 추가

    @Query("SELECT g FROM CodeGroup g WHERE " +
            "(:keyword IS NULL OR g.groupCode LIKE %:keyword% OR g.groupName LIKE %:keyword%) " +
            "ORDER BY g.sortOrder ASC, g.id ASC")
    List<CodeGroup> searchByKeyword(@Param("keyword") String keyword);
}