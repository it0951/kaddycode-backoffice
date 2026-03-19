package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.code.CodeRelationDto;
import com.ustracode.backoffice.dto.code.CodeRelationRequest;
import com.ustracode.backoffice.service.CodeRelationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/code-relations")
@RequiredArgsConstructor
public class CodeRelationController {

    private final CodeRelationService codeRelationService;

    // 전체 조회
    @GetMapping
    public ResponseEntity<List<CodeRelationDto>> getAll() {
        return ResponseEntity.ok(codeRelationService.findAll());
    }

    // 부모 기준 자식 목록
    @GetMapping("/children")
    public ResponseEntity<List<CodeRelationDto>> getChildren(
            @RequestParam String parentGroupCode,
            @RequestParam String parentCode) {
        return ResponseEntity.ok(codeRelationService.findChildren(parentGroupCode, parentCode));
    }

    // 그룹 간 관계 목록 (예: COMPANY → DEPARTMENT 전체)
    @GetMapping("/by-group")
    public ResponseEntity<List<CodeRelationDto>> getByGroupRelation(
            @RequestParam String parentGroupCode,
            @RequestParam String childGroupCode) {
        return ResponseEntity.ok(codeRelationService.findByGroupRelation(parentGroupCode, childGroupCode));
    }

    // 등록
    @PostMapping
    public ResponseEntity<CodeRelationDto> create(@RequestBody CodeRelationRequest request) {
        return ResponseEntity.ok(codeRelationService.create(request));
    }

    // 삭제
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        codeRelationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}