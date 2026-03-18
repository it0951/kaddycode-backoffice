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

    /**
     * GET /api/history?tenantId=1&filter=all|slow|cache|error|token
     */
    @GetMapping
    public ResponseEntity<ChatHistoryDto.ListResponse> getHistory(
            @RequestParam Long tenantId,
            @RequestParam(defaultValue = "all") String filter) {

        return ResponseEntity.ok(chatHistoryService.getHistory(tenantId, filter));
    }
}