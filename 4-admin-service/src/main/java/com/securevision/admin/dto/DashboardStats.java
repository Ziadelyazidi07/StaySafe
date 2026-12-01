package com.securevision.admin.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardStats {
    // Users
    private long totalUsers;
    private long activeUsers;
    private long inactiveUsers;
    private long newUsersToday;

    // Subscriptions
    private long totalSubscriptions;
    private long activeSubscriptions;
    private long pendingSubscriptions;
    private long expiredSubscriptions;
    private long cancelledSubscriptions;

    // Revenue
    private double totalRevenue;
    private double revenueToday;
    private long paymentsToday;

    // Plans breakdown
    private Map<String, Long> subscriptionsByPlan;
}
