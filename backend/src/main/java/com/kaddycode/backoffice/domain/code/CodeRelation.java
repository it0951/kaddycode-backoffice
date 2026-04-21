package com.kaddycode.backoffice.domain.code;

import com.kaddycode.backoffice.domain.entity.Code;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "code_relations",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"parent_code_id", "child_code_id"}
        )
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CodeRelation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "parent_code_id", nullable = false)
    private Code parentCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "child_code_id", nullable = false)
    private Code childCode;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}