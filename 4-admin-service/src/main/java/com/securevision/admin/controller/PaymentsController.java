package com.securevision.admin.controller;

import com.securevision.admin.entity.SyncedPayment;
import com.securevision.admin.repository.SyncedPaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/payments")
@RequiredArgsConstructor
public class PaymentsController {

    private final SyncedPaymentRepository paymentRepo;

    // GET /api/admin/payments
    @GetMapping
    public ResponseEntity<List<SyncedPayment>> getAll(
            @RequestParam(required = false) String status) {
        if (status != null && !status.isEmpty()) {
            return ResponseEntity.ok(paymentRepo.findByStatus(status));
        }
        return ResponseEntity.ok(paymentRepo.findAll());
    }

    // GET /api/admin/payments/user/{userId}
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SyncedPayment>> getByUser(@PathVariable String userId) {
        return ResponseEntity.ok(paymentRepo.findByUserId(userId));
    }

    // GET /api/admin/payments/{id}
    @GetMapping("/{id}")
    public ResponseEntity<SyncedPayment> getById(@PathVariable String id) {
        return ResponseEntity.ok(
                paymentRepo.findById(id)
                        .orElseThrow(() -> new RuntimeException("Payment not found.")));
    }
}
