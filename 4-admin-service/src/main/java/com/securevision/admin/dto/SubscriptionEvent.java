package com.securevision.admin.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SubscriptionEvent {
    private String subscriptionId;
    private String userId;
    private String userEmail;
    private String userName;
    private String planName;
    private Double planPrice;
    private String status;
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private LocalDateTime createdAt;
}
