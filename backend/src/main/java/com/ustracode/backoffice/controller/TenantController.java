package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.tenant.TenantDto;
import com.ustracode.backoffice.repository.TenantRepository;
import com.ustracode.backoffice.service.TenantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tenants")
@RequiredArgsConstructor
public class TenantController {

    private final TenantService tenantService;
    private final TenantRepository tenantRepository;

    @GetMapping
    public ResponseEntity<List<TenantDto.Response>> findAll() {
        return ResponseEntity.ok(tenantService.findAll());
    }

    @GetMapping("/paged")
    public ResponseEntity<PageResponse<TenantDto.Response>> findAllPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "") String keyword) {
        return ResponseEntity.ok(tenantService.findAllPaged(page, size, keyword));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TenantDto.Response> findById(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.findById(id));
    }

    @PostMapping
    public ResponseEntity<TenantDto.Response> create(@RequestBody TenantDto.CreateRequest req) {
        return ResponseEntity.ok(tenantService.create(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TenantDto.Response> update(@PathVariable Long id,
                                                     @RequestBody TenantDto.UpdateRequest req) {
        return ResponseEntity.ok(tenantService.update(id, req));
    }

    @PostMapping("/{id}/regenerate-key")
    public ResponseEntity<TenantDto.Response> regenerateKey(@PathVariable Long id) {
        return ResponseEntity.ok(tenantService.regenerateApiKey(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        tenantService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/verify")
    public ResponseEntity<TenantDto.Response> verifyApiKey(@RequestParam String apiKey) {
        return tenantRepository.findByApiKey(apiKey)
                .map(t -> ResponseEntity.ok(TenantDto.Response.from(t)))
                .orElse(ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }
}