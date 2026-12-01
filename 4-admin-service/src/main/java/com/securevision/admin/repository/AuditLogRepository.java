package com.securevision.admin.repository;

import com.securevision.admin.entity.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    Page<AuditLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<AuditLog> findByPerformedByOrderByCreatedAtDesc(String performedBy);
    List<AuditLog> findByTargetIdOrderByCreatedAtDesc(String targetId);
}
