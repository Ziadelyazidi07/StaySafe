package com.securevision.admin.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "synced_subscriptions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SyncedSubscription {

    @Id
    @Column(nullable = false)
    private String subscriptionId;

    @Column(nullable = false)
    private String userId;

    @Column(nullable = false)
    private String userEmail;

    @Column(nullable = false)
    private String userName;

    @Column(nullable = false)
    private String planName;

    @Column(nullable = false)
    private Double planPrice;

    @Column(nullable = false)
    private String status;          // Pending, Active, Expired, Cancelled

    private LocalDateTime startDate;
    private LocalDateTime endDate;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime syncedAt;

    @PrePersist
    @PreUpdate
    protected void onSync() {
        syncedAt = LocalDateTime.now();
    }
}
