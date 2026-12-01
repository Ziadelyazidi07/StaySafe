package com.securevision.admin.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "synced_users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SyncedUser {

    @Id
    @Column(nullable = false)
    private String userId;      // UUID from PostgreSQL

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    @Column(nullable = false)
    private boolean active;

    @Column(nullable = false)
    private String role;        // "User" or "Admin"

    @Column(nullable = false)
    private LocalDateTime createdAt;

    private LocalDateTime syncedAt;

    @PrePersist
    @PreUpdate
    protected void onSync() {
        syncedAt = LocalDateTime.now();
    }
}
