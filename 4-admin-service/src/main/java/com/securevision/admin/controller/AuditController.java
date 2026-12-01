package com.securevision.admin.controller;

import com.securevision.admin.entity.AuditLog;
import com.securevision.admin.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/audit")
@RequiredArgsConstructor
public class AuditController {

    private final AuditLogRepository auditRepo;

    // GET /api/admin/audit?page=0&size=20
    @GetMapping
    public ResponseEntity<Page<AuditLog>> getAuditLogs(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(
                auditRepo.findAllByOrderByCreatedAtDesc(PageRequest.of(page, size)));
    }

    // GET /api/admin/audit/user/{userId}
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getByUser(@PathVariable String userId) {
        return ResponseEntity.ok(auditRepo.findByTargetIdOrderByCreatedAtDesc(userId));
    }
}
