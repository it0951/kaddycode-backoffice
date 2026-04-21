package com.kaddycode.backoffice.controller;

import com.kaddycode.backoffice.dto.common.PageResponse;
import com.kaddycode.backoffice.dto.masking.MaskingRuleDto;
import com.kaddycode.backoffice.service.MaskingService;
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

    @GetMapping("/rules")
    public ResponseEntity<List<MaskingRuleDto.Response>> getAllRules() {
        return ResponseEntity.ok(maskingService.getAllRules());
    }

    @GetMapping("/rules/paged")
    public ResponseEntity<PageResponse<MaskingRuleDto.Response>> getRulesPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "") String ruleType,
            @RequestParam(required = false) Boolean enabled) {
        return ResponseEntity.ok(maskingService.getRulesPaged(page, size, keyword, ruleType, enabled));
    }

    @GetMapping("/rules/enabled")
    public ResponseEntity<List<MaskingRuleDto.Response>> getEnabledRules() {
        return ResponseEntity.ok(maskingService.getEnabledRules());
    }

    @GetMapping("/rules/{id}")
    public ResponseEntity<MaskingRuleDto.Response> getRule(@PathVariable Long id) {
        return ResponseEntity.ok(maskingService.getRule(id));
    }

    @PostMapping("/rules")
    public ResponseEntity<MaskingRuleDto.Response> createRule(
            @Valid @RequestBody MaskingRuleDto.Request request) {
        return ResponseEntity.ok(maskingService.createRule(request));
    }

    @PutMapping("/rules/{id}")
    public ResponseEntity<MaskingRuleDto.Response> updateRule(
            @PathVariable Long id,
            @Valid @RequestBody MaskingRuleDto.Request request) {
        return ResponseEntity.ok(maskingService.updateRule(id, request));
    }

    @DeleteMapping("/rules/{id}")
    public ResponseEntity<Void> deleteRule(@PathVariable Long id) {
        maskingService.deleteRule(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/rules/{id}/toggle")
    public ResponseEntity<MaskingRuleDto.Response> toggleRule(@PathVariable Long id) {
        return ResponseEntity.ok(maskingService.toggleEnabled(id));
    }

    @PostMapping("/test")
    public ResponseEntity<MaskingRuleDto.TestResponse> testMasking(
            @Valid @RequestBody MaskingRuleDto.TestRequest request) {
        return ResponseEntity.ok(maskingService.applyMasking(request.getText()));
    }

    @PostMapping("/rules/init-defaults")
    public ResponseEntity<Void> initDefaults() {
        maskingService.initDefaultRules();
        return ResponseEntity.ok().build();
    }
}