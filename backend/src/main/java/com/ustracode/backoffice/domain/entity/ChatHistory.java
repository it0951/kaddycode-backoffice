package com.ustracode.backoffice.domain.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_history")
@Getter
@NoArgsConstructor
public class ChatHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String userId;

    @Column
    private Long tenantId;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String userMessage;

    @Column(columnDefinition = "TEXT")
    private String assistantMessage;

    @Column(nullable = false)
    private String model;

    @Column
    private String questionVectorId;

    @Column(nullable = false)
    private boolean cacheHit = false;

    @Column
    private Long responseTimeMs;

    @Column
    private Integer tokenCount;

    @Column(nullable = false)
    private boolean error = false;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    // ── 26일차 추가 ──────────────────────────────────────────────────────────
    @Column(length = 2000)
    private String cachedQuestion;

    @Column(length = 20)
    private String responseSource;

    @Column(length = 50)
    private String provider;

    @Column
    private Integer elapsedMs;
    // ────────────────────────────────────────────────────────────────────────

    @Column(nullable = false)
    private LocalDateTime createdAt;
}