package com.ustracode.backoffice.config;

import com.ustracode.backoffice.domain.entity.User;
import com.ustracode.backoffice.repository.UserRepository;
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

    @Override
    public void run(ApplicationArguments args) {
        if (!userRepository.existsByEmail("admin@ustracode.com")) {
            User admin = User.builder()
                    .email("admin@ustracode.com")
                    .password(passwordEncoder.encode("admin1234!"))
                    .name("관리자")
                    .role(User.Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("✅ 관리자 계정 생성 완료: admin@ustracode.com");
        } else {
            log.info("✅ 관리자 계정 이미 존재함");
        }
    }
}