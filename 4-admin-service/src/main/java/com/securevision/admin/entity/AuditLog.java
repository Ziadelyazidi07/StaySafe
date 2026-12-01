package com.securevision.admin.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "audit_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String action;          // ex: USER_BLOCKED, PLAN_UPDATED

    @Column(nullable = false)
    private String performedBy;     // admin username

    private String targetId;        // ID of affected resource

    private String targetType;      // USER, SUBSCRIPTION, PLAN, PAYMENT

    @Column(length = 1000)
    private String details;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
