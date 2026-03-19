package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.CodeGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CodeGroupRepository extends JpaRepository<CodeGroup, Long> {

    Optional<CodeGroup> findByGroupCode(String groupCode);

    boolean existsByGroupCode(String groupCode);

    @Query("SELECT cg FROM CodeGroup cg WHERE " +
            "(:keyword IS NULL OR cg.groupCode LIKE %:keyword% OR cg.groupName LIKE %:keyword%) " +
            "ORDER BY cg.sortOrder ASC, cg.id ASC")
    List<CodeGroup> searchByKeyword(@Param("keyword") String keyword);

    List<CodeGroup> findAllByOrderBySortOrderAscIdAsc();
}
