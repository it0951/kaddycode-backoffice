package com.ustracode.backoffice.domain.code;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(
        name = "code_relations",
        uniqueConstraints = @UniqueConstraint(
                columnNames = {"parent_group_code", "parent_code", "child_group_code", "child_code"}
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

    @Column(name = "parent_group_code", nullable = false, length = 50)
    private String parentGroupCode;

    @Column(name = "parent_code", nullable = false, length = 50)
    private String parentCode;

    @Column(name = "child_group_code", nullable = false, length = 50)
    private String childGroupCode;

    @Column(name = "child_code", nullable = false, length = 50)
    private String childCode;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}