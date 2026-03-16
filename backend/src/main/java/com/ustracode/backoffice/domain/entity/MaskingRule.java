package com.ustracode.backoffice.domain.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "masking_rules")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MaskingRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 규칙 이름 (예: "주민등록번호", "전화번호")
    @Column(nullable = false)
    private String name;

    // 마스킹 패턴 (정규식, 예: "\d{6}-\d{7}")
    @Column(nullable = false)
    private String pattern;

    // 대체 문자열 (예: "***-*******", "[MASKED]")
    @Column(nullable = false)
    private String replacement;

    // 설명
    private String description;

    // 활성화 여부
    @Column(nullable = false)
    private boolean enabled = true;

    // 우선순위 (낮을수록 먼저 적용)
    @Column(nullable = false)
    private int priority = 0;

    // 규칙 유형 (AUTO: 자동감지, CUSTOM: 수동등록)
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private RuleType ruleType = RuleType.CUSTOM;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public enum RuleType {
        AUTO,   // 자동 감지 패턴 (주민번호, 전화번호 등)
        CUSTOM  // 수동 등록 패턴
    }
}