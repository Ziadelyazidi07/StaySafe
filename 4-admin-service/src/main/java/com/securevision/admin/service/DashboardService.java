package com.securevision.admin.service;

import com.securevision.admin.dto.DashboardStats;
import com.securevision.admin.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final SyncedUserRepository         userRepo;
    private final SyncedSubscriptionRepository subscriptionRepo;
    private final SyncedPaymentRepository      paymentRepo;

    public DashboardStats getStats() {
        // Users
        long totalUsers    = userRepo.count();
        long activeUsers   = userRepo.countByActiveTrue();
        long inactiveUsers = userRepo.countByActiveFalse();
        long newToday      = userRepo.countNewToday();

        // Subscriptions
        long totalSubs    = subscriptionRepo.count();
        long activeSubs   = subscriptionRepo.countByStatus("Active");
        long pendingSubs  = subscriptionRepo.countByStatus("Pending");
        long expiredSubs  = subscriptionRepo.countByStatus("Expired");
        long cancelledSubs = subscriptionRepo.countByStatus("Cancelled");

        // Revenue
        Double totalRevenue = paymentRepo.totalRevenue();
        Double revenueToday = paymentRepo.revenueToday();
        long   paymentsToday = paymentRepo.countToday();

        // Plans breakdown
        Map<String, Long> byPlan = new HashMap<>();
        subscriptionRepo.countByPlan()
                .forEach(row -> byPlan.put((String) row[0], (Long) row[1]));

        return DashboardStats.builder()
                .totalUsers(totalUsers)
                .activeUsers(activeUsers)
                .inactiveUsers(inactiveUsers)
                .newUsersToday(newToday)
                .totalSubscriptions(totalSubs)
                .activeSubscriptions(activeSubs)
                .pendingSubscriptions(pendingSubs)
                .expiredSubscriptions(expiredSubs)
                .cancelledSubscriptions(cancelledSubs)
                .totalRevenue(totalRevenue != null ? totalRevenue : 0.0)
                .revenueToday(revenueToday != null ? revenueToday : 0.0)
                .paymentsToday(paymentsToday)
                .subscriptionsByPlan(byPlan)
                .build();
    }
}
