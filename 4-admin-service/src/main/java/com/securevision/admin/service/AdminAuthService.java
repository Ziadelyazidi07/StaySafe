package com.securevision.admin.service;

import com.securevision.admin.dto.LoginRequest;
import com.securevision.admin.dto.LoginResponse;
import com.securevision.admin.entity.AdminUser;
import com.securevision.admin.entity.AdminRole;
import com.securevision.admin.repository.AdminUserRepository;
import com.securevision.admin.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminAuthService {

    private final AdminUserRepository adminRepo;
    private final PasswordEncoder     passwordEncoder;
    private final JwtUtil             jwtUtil;

    public LoginResponse login(LoginRequest request) {
        AdminUser admin = adminRepo.findByUsername(request.getUsername())
                .orElseThrow(() -> new RuntimeException("Invalid credentials."));

        if (!admin.isActive()) {
            throw new RuntimeException("Account is disabled.");
        }

        if (!passwordEncoder.matches(request.getPassword(), admin.getPassword())) {
            throw new RuntimeException("Invalid credentials.");
        }

        // Update last login
        admin.setLastLoginAt(LocalDateTime.now());
        adminRepo.save(admin);

        String token = jwtUtil.generateToken(admin.getUsername(), admin.getRole().name());

        return LoginResponse.builder()
                .token(token)
                .username(admin.getUsername())
                .email(admin.getEmail())
                .fullName(admin.getFullName())
                .role(admin.getRole().name())
                .expiresIn(86400000L)
                .build();
    }

    // Called at startup to create the default super admin if none exists
    public void createDefaultSuperAdmin() {
        if (adminRepo.count() == 0) {
            AdminUser superAdmin = AdminUser.builder()
                    .username("superadmin")
                    .email("admin@staysafe.com")
                    .password(passwordEncoder.encode(System.getenv().getOrDefault("DEFAULT_ADMIN_PASSWORD", "ChangeMe@2027")))
                    .fullName("Super Admin")
                    .role(AdminRole.SUPER_ADMIN)
                    .active(true)
                    .build();
            adminRepo.save(superAdmin);
            log.info("Default super admin created — username: superadmin (password from DEFAULT_ADMIN_PASSWORD)");
        }
    }
}
