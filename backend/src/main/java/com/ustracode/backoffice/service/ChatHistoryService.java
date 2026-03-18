package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.ChatHistory;
import com.ustracode.backoffice.dto.history.ChatHistoryDto;
import com.ustracode.backoffice.repository.ChatHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatHistoryService {

    private final ChatHistoryRepository chatHistoryRepository;
    private static final int DEFAULT_LIMIT = 50;

    public ChatHistoryDto.ListResponse getHistory(Long tenantId, String filter) {
        PageRequest pageable = PageRequest.of(0, DEFAULT_LIMIT);

        List<ChatHistory> items = switch (filter) {
            case "slow"     -> chatHistoryRepository.findSlowQueries(tenantId, pageable);
            case "cache"    -> chatHistoryRepository.findCacheHitQueries(tenantId, pageable);
            case "error"    -> chatHistoryRepository.findErrorQueries(tenantId, pageable);
            case "token"    -> chatHistoryRepository.findHighTokenQueries(tenantId, pageable);
            default         -> chatHistoryRepository.findByTenantId(tenantId, pageable);
        };

        long total       = chatHistoryRepository.countByTenantId(tenantId);
        long cacheHit    = chatHistoryRepository.countByTenantIdAndCacheHitTrue(tenantId);
        long errorCount  = chatHistoryRepository.countByTenantIdAndErrorTrue(tenantId);
        double cacheRate = total > 0 ? Math.round((double) cacheHit / total * 1000) / 10.0 : 0.0;

        return ChatHistoryDto.ListResponse.builder()
                .items(items.stream().map(ChatHistoryDto.Response::from).collect(Collectors.toList()))
                .stats(ChatHistoryDto.StatsResponse.builder()
                        .total(total)
                        .cacheHitCount(cacheHit)
                        .errorCount(errorCount)
                        .cacheHitRate(cacheRate)
                        .build())
                .build();
    }
}