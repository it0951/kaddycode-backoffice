package com.ustracode.backoffice.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "tenant_api_keys",
        uniqueConstraints = @UniqueConstraint(columnNames = {"tenant_id", "provider"}))
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TenantApiKey {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tenant_id", nullable = false)
    private Tenant tenant;

    @Column(name = "provider", nullable = false, length = 50)
    private String provider;  // OLLAMA, OPENAI, CLAUDE, GEMINI

    @Column(name = "api_key", length = 500)
    private String apiKey;    // Ollama는 null 가능

    @Column(name = "api_url", length = 255)
    private String apiUrl;    // Ollama endpoint URL 등

    @Column(name = "active", nullable = false)
    @Builder.Default
    private Boolean active = true;

    @Column(name = "model", length = 100)
    private String model;  // 해당 Provider에서 사용할 모델

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}