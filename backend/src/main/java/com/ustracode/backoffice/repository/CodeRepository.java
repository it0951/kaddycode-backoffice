package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.Code;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CodeRepository extends JpaRepository<Code, Long> {

    List<Code> findByCodeGroupIdOrderBySortOrderAscIdAsc(Long groupId);

    boolean existsByCodeGroupIdAndCode(Long groupId, String code);

    @Query("SELECT c FROM Code c WHERE c.codeGroup.id = :groupId AND " +
            "(:keyword IS NULL OR c.code LIKE %:keyword% OR c.codeName LIKE %:keyword%) " +
            "ORDER BY c.sortOrder ASC, c.id ASC")
    List<Code> searchByGroupIdAndKeyword(@Param("groupId") Long groupId,
                                         @Param("keyword") String keyword);
}
