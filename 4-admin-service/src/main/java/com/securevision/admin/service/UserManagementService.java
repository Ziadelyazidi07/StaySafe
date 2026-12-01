package com.securevision.admin.service;

import com.securevision.admin.entity.AuditLog;
import com.securevision.admin.entity.SyncedUser;
import com.securevision.admin.repository.AuditLogRepository;
import com.securevision.admin.repository.SyncedUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserManagementService {
    private final SyncedUserRepository userRepo;
    private final AuditLogRepository   auditRepo;
    private final RabbitTemplate       rabbitTemplate;

    public List<SyncedUser> getAllUsers() {
        return userRepo.findAll();
    }

    public SyncedUser getUserById(String id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found."));
    }

    // Trouve ou crée un user minimal si non synchronisé
    private SyncedUser getOrCreateUser(String userId) {
        return userRepo.findById(userId).orElseGet(() -> {
            SyncedUser u = SyncedUser.builder()
                    .userId(userId)
                    .email("unknown@unknown.com")
                    .fullName("Unknown")
                    .active(true)
                    .role("User")
                    .createdAt(LocalDateTime.now())
                    .build();
            return userRepo.save(u);
        });
    }

    public SyncedUser toggleUserActive(String userId, String performedBy) {
        SyncedUser user = getOrCreateUser(userId);
        user.setActive(!user.isActive());
        userRepo.save(user);

        String action = user.isActive() ? "USER_ACTIVATED" : "USER_BLOCKED";
        auditRepo.save(AuditLog.builder()
                .action(action)
                .performedBy(performedBy)
                .targetId(userId)
                .targetType("USER")
                .details("User " + user.getEmail() + " is now " + (user.isActive() ? "active" : "blocked"))
                .build());

        rabbitTemplate.convertAndSend("securevision", "admin.user.status", Map.of(
                "userId", userId,
                "active", user.isActive(),
                "performedBy", performedBy
        ));
        return user;
    }

    public SyncedUser changeUserRole(String userId, String newRole, String performedBy) {
        SyncedUser user = getOrCreateUser(userId);
        String oldRole = user.getRole();
        user.setRole(newRole);
        userRepo.save(user);

        auditRepo.save(AuditLog.builder()
                .action("USER_ROLE_CHANGED")
                .performedBy(performedBy)
                .targetId(userId)
                .targetType("USER")
                .details("Role changed from " + oldRole + " to " + newRole)
                .build());

        rabbitTemplate.convertAndSend("securevision", "admin.user.role", Map.of(
                "userId", userId,
                "role", newRole,
                "performedBy", performedBy
        ));
        return user;
    }

    public void deleteUser(String userId, String performedBy) {
        SyncedUser user = getOrCreateUser(userId);

        auditRepo.save(AuditLog.builder()
                .action("USER_DELETED")
                .performedBy(performedBy)
                .targetId(userId)
                .targetType("USER")
                .details("User " + user.getEmail() + " deleted by admin " + performedBy)
                .build());

        rabbitTemplate.convertAndSend("securevision", "admin.user.deleted", Map.of(
                "userId", userId,
                "performedBy", performedBy
        ));
        userRepo.delete(user);
    }
}