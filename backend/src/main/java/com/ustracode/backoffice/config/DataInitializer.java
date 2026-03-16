package com.ustracode.backoffice.config;

import com.ustracode.backoffice.domain.entity.User;
import com.ustracode.backoffice.repository.UserRepository;
import com.ustracode.backoffice.service.MaskingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MaskingService maskingService;

    @Override
    public void run(ApplicationArguments args) {
        initAdminUser();
        initMaskingRules();
    }

    private void initAdminUser() {
        if (userRepository.findByEmail("admin@ustracode.com").isEmpty()) {
            User admin = User.builder()
                    .email("admin@ustracode.com")
                    .password(passwordEncoder.encode("admin1234!"))
                    .name("관리자")
                    .role(User.Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("Admin user created: admin@ustracode.com");
        }
    }

    private void initMaskingRules() {
        maskingService.initDefaultRules();
    }
}