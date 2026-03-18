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

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final TenantRepository tenantRepository;
    private final PasswordEncoder passwordEncoder;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(UserResponse::from).collect(Collectors.toList());
    }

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
                .project(req.getProject())
                .role(req.getRole() != null ? req.getRole() : User.Role.USER)
                .active(req.isActive())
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
}