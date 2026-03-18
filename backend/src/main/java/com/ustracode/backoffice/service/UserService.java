package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.User;
import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.response.UserResponse;
import com.ustracode.backoffice.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream().map(UserResponse::from).collect(Collectors.toList());
    }

    public PageResponse<UserResponse> getUsersPaged(
            int page, int size, String keyword, String role, Boolean active) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        User.Role roleEnum = (role == null || role.isBlank())
                ? null
                : User.Role.valueOf(role);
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