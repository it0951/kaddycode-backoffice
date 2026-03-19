package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.code.CodeGroupDto;
import com.ustracode.backoffice.dto.code.CodeGroupRequest;
import com.ustracode.backoffice.service.CodeGroupService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/code-groups")
@RequiredArgsConstructor
public class CodeGroupController {

    private final CodeGroupService codeGroupService;

    @GetMapping
    public ResponseEntity<List<CodeGroupDto>> getAll(
            @RequestParam(required = false) String keyword) {
        return ResponseEntity.ok(codeGroupService.getAll(keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CodeGroupDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(codeGroupService.getById(id));
    }

    @PostMapping
    public ResponseEntity<CodeGroupDto> create(@RequestBody CodeGroupRequest request) {
        return ResponseEntity.ok(codeGroupService.create(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CodeGroupDto> update(
            @PathVariable Long id,
            @RequestBody CodeGroupRequest request) {
        return ResponseEntity.ok(codeGroupService.update(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        codeGroupService.delete(id);
        return ResponseEntity.noContent().build();
    }
}