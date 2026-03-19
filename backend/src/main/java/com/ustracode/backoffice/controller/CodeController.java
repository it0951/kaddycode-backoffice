package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.code.CodeDto;
import com.ustracode.backoffice.dto.code.CodeRequest;
import com.ustracode.backoffice.service.CodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/codes")
@RequiredArgsConstructor
public class CodeController {

    private final CodeService codeService;

    @GetMapping
    public ResponseEntity<List<CodeDto>> getByGroupId(
            @RequestParam Long groupId,
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(codeService.getByGroupId(groupId, keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CodeDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(codeService.getById(id));
    }

    @PostMapping
    public ResponseEntity<CodeDto> create(@RequestBody CodeRequest request) {
        return ResponseEntity.ok(codeService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CodeDto> update(
            @PathVariable Long id,
            @RequestBody CodeRequest request) {
        return ResponseEntity.ok(codeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        codeService.delete(id);
        return ResponseEntity.noContent().build();
    }
}