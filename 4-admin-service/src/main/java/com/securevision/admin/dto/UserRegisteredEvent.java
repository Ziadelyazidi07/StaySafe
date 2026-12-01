package com.securevision.admin.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class UserRegisteredEvent {
    private String userId;
    private String email;
    private String fullName;
    private String phone;
    private LocalDateTime createdAt;
}
