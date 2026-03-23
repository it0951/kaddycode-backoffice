package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.request.UserCreateRequest;
import com.ustracode.backoffice.dto.request.UserUpdateRequest;
import com.ustracode.backoffice.dto.response.UserResponse;
import com.ustracode.backoffice.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<UserResponse>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/paged")
    public ResponseEntity<PageResponse<UserResponse>> getUsersPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "") String role,
            @RequestParam(required = false) Boolean active) {
        return ResponseEntity.ok(userService.getUsersPaged(page, size, keyword, role, active));
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        try { return ResponseEntity.ok(userService.getUserById(id)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody UserCreateRequest req) {
        try { return ResponseEntity.ok(userService.createUser(req)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserUpdateRequest req) {
        try { return ResponseEntity.ok(userService.updateUser(id, req)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestBody Map<String, String> request) {
        try { return ResponseEntity.ok(userService.updateUserRole(id, request.get("role"))); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    @PatchMapping("/{id}/toggle-active")
    public ResponseEntity<?> toggleActive(@PathVariable Long id) {
        try { return ResponseEntity.ok(userService.toggleUserActive(id)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        try { userService.deleteUser(id); return ResponseEntity.ok(Map.of("message", "삭제되었습니다.")); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    // ── 이메일 인증 ───────────────────────────────────────────────

    // 인증코드 발급
    @PostMapping("/{id}/verification-code")
    public ResponseEntity<?> issueVerificationCode(@PathVariable Long id) {
        try { return ResponseEntity.ok(userService.issueVerificationCode(id)); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    // 인증코드 검증 (인증 페이지에서 호출 - 인증 불필요 public API)
    @PostMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestBody Map<String, String> req) {
        try { return ResponseEntity.ok(userService.verifyEmail(req.get("email"), req.get("code"))); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    // 테넌트 키 이메일 발송 (인증 완료 후 USER가 요청)
    @PostMapping("/send-tenant-key")
    public ResponseEntity<?> sendTenantKey(@RequestBody Map<String, String> req) {
        try { return ResponseEntity.ok(userService.sendTenantKey(req.get("email"))); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }

    // 신규 사용자 인증코드 요청
    @PostMapping("/request-verification")
    public ResponseEntity<?> requestVerification(@RequestBody Map<String, String> req) {
        try { return ResponseEntity.ok(userService.requestVerification(
                req.get("email"), req.get("projectCode"))); }
        catch (RuntimeException e) { return ResponseEntity.badRequest().body(Map.of("message", e.getMessage())); }
    }
}