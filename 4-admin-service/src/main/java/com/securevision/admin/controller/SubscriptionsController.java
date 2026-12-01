package com.securevision.admin.controller;

import com.securevision.admin.entity.SyncedSubscription;
import com.securevision.admin.service.SubscriptionManagementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/subscriptions")
@RequiredArgsConstructor
public class SubscriptionsController {

    private final SubscriptionManagementService subscriptionService;

    // GET /api/admin/subscriptions
    @GetMapping
    public ResponseEntity<List<SyncedSubscription>> getAll(
            @RequestParam(required = false) String status) {
        if (status != null && !status.isEmpty()) {
            return ResponseEntity.ok(subscriptionService.getByStatus(status));
        }
        return ResponseEntity.ok(subscriptionService.getAll());
    }

    // GET /api/admin/subscriptions/{id}
    @GetMapping("/{id}")
    public ResponseEntity<SyncedSubscription> getById(@PathVariable String id) {
        return ResponseEntity.ok(subscriptionService.getById(id));
    }

    // GET /api/admin/subscriptions/user/{userId}
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SyncedSubscription>> getByUser(@PathVariable String userId) {
        return ResponseEntity.ok(subscriptionService.getByUser(userId));
    }

    // PUT /api/admin/subscriptions/{id}/cancel
    @PutMapping("/{id}/cancel")
    public ResponseEntity<SyncedSubscription> forceCancel(
            @PathVariable String id,
            Authentication auth) {
        return ResponseEntity.ok(subscriptionService.forceCancel(id, auth.getName()));
    }
}
