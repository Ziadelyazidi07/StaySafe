package com.securevision.admin.messaging;

import com.securevision.admin.config.RabbitMQConfig;
import com.securevision.admin.dto.PaymentCompletedEvent;
import com.securevision.admin.dto.SubscriptionEvent;
import com.securevision.admin.dto.UserRegisteredEvent;
import com.securevision.admin.entity.SyncedPayment;
import com.securevision.admin.entity.SyncedSubscription;
import com.securevision.admin.entity.SyncedUser;
import com.securevision.admin.repository.SyncedPaymentRepository;
import com.securevision.admin.repository.SyncedSubscriptionRepository;
import com.securevision.admin.repository.SyncedUserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class EventListener {

    private final SyncedUserRepository         userRepo;
    private final SyncedSubscriptionRepository subscriptionRepo;
    private final SyncedPaymentRepository      paymentRepo;

    // ── User events ────────────────────────────────────────────

    @RabbitListener(queues = RabbitMQConfig.QUEUE_USER)
    public void handleUserEvent(UserRegisteredEvent event) {
        try {
            log.info("Received user event: {} - {}", event.getUserId(), event.getEmail());

            SyncedUser user = userRepo.findById(event.getUserId())
                    .orElse(SyncedUser.builder()
                            .userId(event.getUserId())
                            .build());

            user.setEmail(event.getEmail());
            user.setFullName(event.getFullName());
            user.setPhone(event.getPhone());
            user.setActive(true);
            user.setRole("User");
            if (user.getCreatedAt() == null && event.getCreatedAt() != null) {
                user.setCreatedAt(event.getCreatedAt());
            }

            userRepo.save(user);
            log.info("User synced: {}", event.getEmail());
        } catch (Exception e) {
            log.error("Failed to sync user event: {}", e.getMessage());
        }
    }

    // ── Payment events ─────────────────────────────────────────

    @RabbitListener(queues = RabbitMQConfig.QUEUE_PAYMENT)
    public void handlePaymentEvent(PaymentCompletedEvent event) {
        try {
            log.info("Received payment event: {} - ${}", event.getPaymentId(), event.getAmount());

            SyncedPayment payment = paymentRepo.findById(event.getPaymentId())
                    .orElse(SyncedPayment.builder()
                            .paymentId(event.getPaymentId())
                            .build());

            payment.setUserId(event.getUserId());
            payment.setUserEmail(event.getUserEmail());
            payment.setUserName(event.getUserName());
            payment.setSubscriptionId(event.getSubscriptionId());
            payment.setAmount(event.getAmount());
            payment.setCurrency(event.getCurrency() != null ? event.getCurrency() : "USD");
            payment.setPaymentMethod(event.getPaymentMethod());
            payment.setStatus(event.getStatus() != null ? event.getStatus() : "Completed");
            payment.setTransactionId(event.getTransactionId());
            if (payment.getCreatedAt() == null && event.getCreatedAt() != null) {
                payment.setCreatedAt(event.getCreatedAt());
            }

            paymentRepo.save(payment);
            log.info("Payment synced: {}", event.getPaymentId());
        } catch (Exception e) {
            log.error("Failed to sync payment event: {}", e.getMessage());
        }
    }

    // ── Subscription events ────────────────────────────────────

    @RabbitListener(queues = RabbitMQConfig.QUEUE_SUB)
    public void handleSubscriptionEvent(SubscriptionEvent event) {
        try {
            log.info("Received subscription event: {} - {}", event.getSubscriptionId(), event.getStatus());

            SyncedSubscription sub = subscriptionRepo.findById(event.getSubscriptionId())
                    .orElse(SyncedSubscription.builder()
                            .subscriptionId(event.getSubscriptionId())
                            .build());

            sub.setUserId(event.getUserId());
            sub.setUserEmail(event.getUserEmail());
            sub.setUserName(event.getUserName());
            sub.setPlanName(event.getPlanName());
            sub.setPlanPrice(event.getPlanPrice());
            sub.setStatus(event.getStatus());
            sub.setStartDate(event.getStartDate());
            sub.setEndDate(event.getEndDate());
            if (sub.getCreatedAt() == null && event.getCreatedAt() != null) {
                sub.setCreatedAt(event.getCreatedAt());
            }

            subscriptionRepo.save(sub);
            log.info("Subscription synced: {}", event.getSubscriptionId());
        } catch (Exception e) {
            log.error("Failed to sync subscription event: {}", e.getMessage());
        }
    }
}
