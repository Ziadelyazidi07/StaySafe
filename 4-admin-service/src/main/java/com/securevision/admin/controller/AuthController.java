package com.securevision.admin.controller;

import com.securevision.admin.dto.LoginRequest;
import com.securevision.admin.dto.LoginResponse;
import com.securevision.admin.service.AdminAuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AdminAuthService authService;

    // POST /api/admin/auth/login
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    // GET /api/admin/auth/me
    @GetMapping("/me")
    public ResponseEntity<?> me(
            org.springframework.security.core.Authentication authentication) {
        return ResponseEntity.ok(java.util.Map.of(
                "username", authentication.getName(),
                "role",     authentication.getAuthorities().iterator().next().getAuthority()
        ));
    }
}
