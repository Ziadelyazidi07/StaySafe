package com.securevision.admin.service;

import com.securevision.admin.entity.AuditLog;
import com.securevision.admin.entity.SyncedSubscription;
import com.securevision.admin.repository.AuditLogRepository;
import com.securevision.admin.repository.SyncedSubscriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SubscriptionManagementService {

    private final SyncedSubscriptionRepository subscriptionRepo;
    private final AuditLogRepository           auditRepo;

    public List<SyncedSubscription> getAll() {
        return subscriptionRepo.findAll();
    }

    public List<SyncedSubscription> getByStatus(String status) {
        return subscriptionRepo.findByStatus(status);
    }

    public List<SyncedSubscription> getByUser(String userId) {
        return subscriptionRepo.findByUserId(userId);
    }

    public SyncedSubscription getById(String id) {
        return subscriptionRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found."));
    }

    // Force cancel a subscription (admin action)
    public SyncedSubscription forceCancel(String subscriptionId, String performedBy) {
        SyncedSubscription sub = getById(subscriptionId);
        sub.setStatus("Cancelled");
        subscriptionRepo.save(sub);

        auditRepo.save(AuditLog.builder()
                .action("SUBSCRIPTION_FORCE_CANCELLED")
                .performedBy(performedBy)
                .targetId(subscriptionId)
                .targetType("SUBSCRIPTION")
                .details("Subscription for " + sub.getUserEmail() +
                         " (" + sub.getPlanName() + ") force-cancelled by admin " + performedBy)
                .build());

        return sub;
    }
}
