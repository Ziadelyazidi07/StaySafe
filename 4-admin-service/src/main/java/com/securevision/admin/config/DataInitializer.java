package com.securevision.admin.config;

import com.securevision.admin.service.AdminAuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements ApplicationRunner {

    private final AdminAuthService authService;

    @Override
    public void run(ApplicationArguments args) {
        authService.createDefaultSuperAdmin();
    }
}
