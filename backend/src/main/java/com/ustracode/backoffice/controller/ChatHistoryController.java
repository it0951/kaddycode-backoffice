package com.ustracode.backoffice.controller;

import com.ustracode.backoffice.dto.history.ChatHistoryDto;
import com.ustracode.backoffice.service.ChatHistoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/history")
@RequiredArgsConstructor
public class ChatHistoryController {

    private final ChatHistoryService chatHistoryService;

    @GetMapping
    public ResponseEntity<ChatHistoryDto.ListResponse> getHistory(
            @RequestParam Long tenantId,
            @RequestParam(defaultValue = "all") String filter) {
        return ResponseEntity.ok(chatHistoryService.getHistory(tenantId, filter));
    }

    @GetMapping("/paged")
    public ResponseEntity<ChatHistoryDto.PagedResponse> getHistoryPaged(
            @RequestParam Long tenantId,
            @RequestParam(defaultValue = "all") String filter,
            @RequestParam(defaultValue = "") String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(chatHistoryService.getHistoryPaged(tenantId, filter, keyword, page, size));
    }
}