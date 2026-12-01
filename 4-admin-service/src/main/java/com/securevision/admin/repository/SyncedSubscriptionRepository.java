package com.securevision.admin.repository;

import com.securevision.admin.entity.SyncedSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SyncedSubscriptionRepository extends JpaRepository<SyncedSubscription, String> {
    List<SyncedSubscription> findByStatus(String status);
    List<SyncedSubscription> findByUserId(String userId);
    long countByStatus(String status);

    @Query("SELECT s.planName, COUNT(s) FROM SyncedSubscription s GROUP BY s.planName")
    List<Object[]> countByPlan();

    @Query("SELECT SUM(s.planPrice) FROM SyncedSubscription s WHERE s.status = 'Active'")
    Double totalRevenue();
}
