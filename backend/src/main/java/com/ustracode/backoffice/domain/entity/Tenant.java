package com.ustracode.backoffice.domain.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "tenants")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Tenant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(name = "api_key", nullable = false, unique = true)
    private String apiKey;

    @Column(name = "ai_provider")
    @Builder.Default
    private String aiProvider = "OLLAMA";

    @Column(name = "ai_model")
    @Builder.Default
    private String aiModel = "qwen2.5-coder:14b";

    @Column(name = "internal_server_url")
    private String internalServerUrl;

    @Column(name = "company", length = 100)
    private String company;

    @Column(name = "department", length = 100)
    private String department;

    @Column(name = "project", length = 100)
    private String project;

    @Builder.Default
    private Boolean active = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}