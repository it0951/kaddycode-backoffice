package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.Tenant;
import com.ustracode.backoffice.domain.entity.User;
import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.request.UserCreateRequest;
import com.ustracode.backoffice.dto.request.UserUpdateRequest;
import com.ustracode.backoffice.dto.response.UserResponse;
import com.ustracode.backoffice.repository.TenantRepository;
import com.ustracode.backoffice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)  //
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(UserResponse::from).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)  //
    public PageResponse<UserResponse> getUsersPaged(
            int page, int size, String keyword, String role, Boolean active) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        User.Role roleEnum = (role == null || role.isBlank()) ? null : User.Role.valueOf(role);
        return PageResponse.from(
                userRepository.searchWithFilter(keyword, roleEnum, active, pageable)
                        .map(UserResponse::from)
        );
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        return UserResponse.from(user);
    }

    @Transactional
    public UserResponse createUser(UserCreateRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("이미 사용 중인 이메일입니다: " + req.getEmail());
        }
        Tenant tenant = null;
        if (req.getTenantId() != null) {
            tenant = tenantRepository.findById(req.getTenantId())
                    .orElseThrow(() -> new RuntimeException("테넌트를 찾을 수 없습니다."));
        }
        User user = User.builder()
                .tenant(tenant)
                .email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .name(req.getName())
                .company(req.getCompany())
                .department(req.getDepartment())
                .project(req.getProject())
                .role(req.getRole() != null ? req.getRole() : User.Role.USER)
                .active(req.isActive())
                .emailVerified(false)
                .build();
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUser(Long id, UserUpdateRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        if (req.getTenantId() != null) {
            Tenant tenant = tenantRepository.findById(req.getTenantId())
                    .orElseThrow(() -> new RuntimeException("테넌트를 찾을 수 없습니다."));
            user.setTenant(tenant);
        }
        if (req.getName() != null) user.setName(req.getName());
        if (req.getCompany() != null) user.setCompany(req.getCompany());
        if (req.getDepartment() != null) user.setDepartment(req.getDepartment());
        if (req.getProject() != null) user.setProject(req.getProject());
        if (req.getRole() != null) user.setRole(req.getRole());
        if (req.getActive() != null) user.setActive(req.getActive());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse updateUserRole(Long id, String role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        user.setRole(User.Role.valueOf(role));
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public UserResponse toggleUserActive(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        user.setActive(!user.isActive());
        return UserResponse.from(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) throw new RuntimeException("사용자를 찾을 수 없습니다.");
        userRepository.deleteById(id);
    }

    // ── 이메일 인증 ───────────────────────────────────────────────

    // 인증코드 발급 (6자리 숫자)
    @Transactional
    public UserResponse issueVerificationCode(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new RuntimeException("이미 인증된 사용자입니다.");
        }
        String code = String.format("%06d", new Random().nextInt(1000000));
        user.setVerificationCode(code);
        user.setVerificationCodeExpiresAt(LocalDateTime.now().plusMinutes(30));
        return UserResponse.from(userRepository.save(user));
    }

    // 인증코드 검증
    @Transactional
    public Map<String, Object> verifyEmail(String email, String code) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));
        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new RuntimeException("이미 인증된 사용자입니다.");
        }
        if (user.getVerificationCode() == null || !user.getVerificationCode().equals(code)) {
            throw new RuntimeException("인증코드가 올바르지 않습니다.");
        }
        if (user.getVerificationCodeExpiresAt() == null ||
                LocalDateTime.now().isAfter(user.getVerificationCodeExpiresAt())) {
            throw new RuntimeException("인증코드가 만료되었습니다. 다시 발급해주세요.");
        }

        user.setEmailVerified(true);
        user.setVerificationCode(null);
        user.setVerificationCodeExpiresAt(null);

        // 인증 완료 시 Tenant 자동 연결
        if (user.getCompany() != null && user.getDepartment() != null && user.getProject() != null) {
            tenantRepository.findByCompanyCodeAndDepartmentCodeAndProjectCode(
                    user.getCompany(), user.getDepartment(), user.getProject()
            ).ifPresent(user::setTenant);
        }

        userRepository.save(user);

        return Map.of(
                "message", "인증이 완료되었습니다.",
                "role", user.getRole().name()
        );
    }

    // ── 테넌트 키 발송 (인증 완료 USER용) ──────────────────────────────────────
    @Transactional(readOnly = true)
    public Map<String, Object> sendTenantKey(String email) {
        // 1. 사용자 조회
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("사용자를 찾을 수 없습니다."));

        // 2. 이메일 인증 완료 여부 확인
        if (!Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new RuntimeException("이메일 인증이 완료되지 않았습니다.");
        }

        // 3. Tenant 연결 여부 확인
        if (user.getTenant() == null) {
            throw new RuntimeException("연결된 Tenant가 없습니다. 관리자에게 문의하세요.");
        }

        // 4. Tenant API Key 조회
        String tenantApiKey = user.getTenant().getApiKey();
        if (tenantApiKey == null || tenantApiKey.isBlank()) {
            throw new RuntimeException("발급된 API Key가 없습니다. 관리자에게 문의하세요.");
        }

        // 5. TODO: 이메일 발송 (EmailService 구축 후 활성화)
        // emailService.sendTenantKey(email, tenantApiKey);

        // 6. 임시: 개발 단계에서 응답에 키 포함 (운영 시 제거 후 이메일만 발송)
        return Map.of(
                "message", "Tenant API Key가 발송되었습니다.",
                "tenantApiKey", tenantApiKey
        );
    }
}