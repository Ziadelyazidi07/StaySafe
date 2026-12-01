package com.securevision.admin.repository;

import com.securevision.admin.entity.SyncedUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface SyncedUserRepository extends JpaRepository<SyncedUser, String> {
    List<SyncedUser> findByActiveTrue();
    List<SyncedUser> findByActiveFalse();
    long countByActiveTrue();
    long countByActiveFalse();

    @Query("SELECT COUNT(u) FROM SyncedUser u WHERE u.createdAt >= CURRENT_DATE")
    long countNewToday();
}
