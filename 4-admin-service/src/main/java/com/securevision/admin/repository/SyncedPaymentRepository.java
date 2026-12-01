package com.securevision.admin.repository;

import com.securevision.admin.entity.SyncedPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SyncedPaymentRepository extends JpaRepository<SyncedPayment, String> {
    List<SyncedPayment> findByUserId(String userId);
    List<SyncedPayment> findByStatus(String status);

    @Query("SELECT SUM(p.amount) FROM SyncedPayment p WHERE p.status = 'Completed'")
    Double totalRevenue();

    @Query("SELECT SUM(p.amount) FROM SyncedPayment p WHERE p.status = 'Completed' AND p.createdAt >= CURRENT_DATE")
    Double revenueToday();

    @Query("SELECT COUNT(p) FROM SyncedPayment p WHERE p.createdAt >= CURRENT_DATE")
    long countToday();
}
