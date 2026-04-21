package com.kaddycode.backoffice.repository;

import com.kaddycode.backoffice.domain.entity.MaskingRule;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MaskingRuleRepository extends JpaRepository<MaskingRule, Long> {

    List<MaskingRule> findByEnabledTrueOrderByPriorityAsc();
    List<MaskingRule> findAllByOrderByPriorityAsc();

    @Query("SELECT r FROM MaskingRule r WHERE " +
            "(:keyword IS NULL OR :keyword = '' OR " +
            "LOWER(r.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.pattern) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(r.description) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
            "(:ruleType IS NULL OR r.ruleType = :ruleType) AND " +
            "(:enabled IS NULL OR r.enabled = :enabled) " +
            "ORDER BY r.priority ASC")
    Page<MaskingRule> searchWithFilter(
            @Param("keyword") String keyword,
            @Param("ruleType") MaskingRule.RuleType ruleType,
            @Param("enabled") Boolean enabled,
            Pageable pageable);
}