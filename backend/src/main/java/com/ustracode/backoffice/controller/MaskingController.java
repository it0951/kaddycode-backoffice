package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.masking.MaskingRuleDto;
import com.ustracode.backoffice.service.MaskingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/masking")
@RequiredArgsConstructor
public class MaskingController {

    private final MaskingService maskingService;

    // 전체 규칙 조회
    @GetMapping("/rules")
    public ResponseEntity<List<MaskingRuleDto.Response>> getAllRules() {
        return ResponseEntity.ok(maskingService.getAllRules());
    }

    // 활성화된 규칙만 조회 (Internal Server에서 호출)
    @GetMapping("/rules/enabled")
    public ResponseEntity<List<MaskingRuleDto.Response>> getEnabledRules() {
        return ResponseEntity.ok(maskingService.getEnabledRules());
    }

    // 단일 규칙 조회
    @GetMapping("/rules/{id}")
    public ResponseEntity<MaskingRuleDto.Response> getRule(@PathVariable Long id) {
        return ResponseEntity.ok(maskingService.getRule(id));
    }

    // 규칙 생성
    @PostMapping("/rules")
    public ResponseEntity<MaskingRuleDto.Response> createRule(
            @Valid @RequestBody MaskingRuleDto.Request request) {
        return ResponseEntity.ok(maskingService.createRule(request));
    }

    // 규칙 수정
    @PutMapping("/rules/{id}")
    public ResponseEntity<MaskingRuleDto.Response> updateRule(
            @PathVariable Long id,
            @Valid @RequestBody MaskingRuleDto.Request request) {
        return ResponseEntity.ok(maskingService.updateRule(id, request));
    }

    // 규칙 삭제
    @DeleteMapping("/rules/{id}")
    public ResponseEntity<Void> deleteRule(@PathVariable Long id) {
        maskingService.deleteRule(id);
        return ResponseEntity.noContent().build();
    }

    // 활성화/비활성화 토글
    @PatchMapping("/rules/{id}/toggle")
    public ResponseEntity<MaskingRuleDto.Response> toggleRule(@PathVariable Long id) {
        return ResponseEntity.ok(maskingService.toggleEnabled(id));
    }

    // 마스킹 테스트
    @PostMapping("/test")
    public ResponseEntity<MaskingRuleDto.TestResponse> testMasking(
            @Valid @RequestBody MaskingRuleDto.TestRequest request) {
        return ResponseEntity.ok(maskingService.applyMasking(request.getText()));
    }

    // 기본 규칙 초기화
    @PostMapping("/rules/init-defaults")
    public ResponseEntity<Void> initDefaults() {
        maskingService.initDefaultRules();
        return ResponseEntity.ok().build();
    }
}