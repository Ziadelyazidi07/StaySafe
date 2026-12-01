package com.securevision.admin.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PaymentCompletedEvent {
    private String paymentId;
    private String userId;
    private String userEmail;
    private String userName;
    private String subscriptionId;
    private String planName;
    private Double amount;
    private String currency;
    private String paymentMethod;
    private String status;
    private String transactionId;
    private LocalDateTime createdAt;
}
