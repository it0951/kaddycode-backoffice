package com.ustracode.backoffice.repository;

import com.ustracode.backoffice.domain.entity.MaskingRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MaskingRuleRepository extends JpaRepository<MaskingRule, Long> {

    // 활성화된 규칙만 우선순위 순으로 조회
    List<MaskingRule> findByEnabledTrueOrderByPriorityAsc();

    // 전체 규칙 우선순위 순으로 조회
    List<MaskingRule> findAllByOrderByPriorityAsc();
}