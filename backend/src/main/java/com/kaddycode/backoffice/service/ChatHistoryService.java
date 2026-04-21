package com.kaddycode.backoffice.service;

import com.kaddycode.backoffice.domain.entity.ChatHistory;
import com.kaddycode.backoffice.dto.common.PageResponse;
import com.kaddycode.backoffice.dto.history.ChatHistoryDto;
import com.kaddycode.backoffice.repository.ChatHistoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatHistoryService {

    private final ChatHistoryRepository chatHistoryRepository;
    private static final int DEFAULT_LIMIT = 50;

    // 기존 호환용 (filter 탭 전환)
    public ChatHistoryDto.ListResponse getHistory(Long tenantId, String filter) {
        PageRequest pageable = PageRequest.of(0, DEFAULT_LIMIT);
        List<ChatHistory> items = switch (filter) {
            case "slow"  -> chatHistoryRepository.findSlowQueries(tenantId, pageable);
            case "cache" -> chatHistoryRepository.findCacheHitQueries(tenantId, pageable);
            case "error" -> chatHistoryRepository.findErrorQueries(tenantId, pageable);
            case "token" -> chatHistoryRepository.findHighTokenQueries(tenantId, pageable);
            default      -> chatHistoryRepository.findByTenantId(tenantId, pageable);
        };
        return buildListResponse(tenantId, items);
    }

    // 페이징 + 키워드 검색
    public ChatHistoryDto.PagedResponse getHistoryPaged(
            Long tenantId, String filter, String keyword, int page, int size) {
        PageRequest pageable = PageRequest.of(page, size);
        Page<ChatHistory> pageResult = switch (filter) {
            case "slow"  -> chatHistoryRepository.searchSlow(tenantId, keyword, pageable);
            case "cache" -> chatHistoryRepository.searchCache(tenantId, keyword, pageable);
            case "error" -> chatHistoryRepository.searchError(tenantId, keyword, pageable);
            case "token" -> chatHistoryRepository.searchToken(tenantId, keyword, pageable);
            default      -> chatHistoryRepository.searchAll(tenantId, keyword, pageable);
        };

        long total      = chatHistoryRepository.countByTenantId(tenantId);
        long cacheHit   = chatHistoryRepository.countByTenantIdAndCacheHitTrue(tenantId);
        long errorCount = chatHistoryRepository.countByTenantIdAndErrorTrue(tenantId);
        double cacheRate = total > 0 ? Math.round((double) cacheHit / total * 1000) / 10.0 : 0.0;

        return ChatHistoryDto.PagedResponse.builder()
                .page(PageResponse.from(pageResult.map(ChatHistoryDto.Response::from)))
                .stats(ChatHistoryDto.StatsResponse.builder()
                        .total(total).cacheHitCount(cacheHit)
                        .errorCount(errorCount).cacheHitRate(cacheRate).build())
                .build();
    }

    private ChatHistoryDto.ListResponse buildListResponse(Long tenantId, List<ChatHistory> items) {
        long total      = chatHistoryRepository.countByTenantId(tenantId);
        long cacheHit   = chatHistoryRepository.countByTenantIdAndCacheHitTrue(tenantId);
        long errorCount = chatHistoryRepository.countByTenantIdAndErrorTrue(tenantId);
        double cacheRate = total > 0 ? Math.round((double) cacheHit / total * 1000) / 10.0 : 0.0;
        return ChatHistoryDto.ListResponse.builder()
                .items(items.stream().map(ChatHistoryDto.Response::from).collect(Collectors.toList()))
                .stats(ChatHistoryDto.StatsResponse.builder()
                        .total(total).cacheHitCount(cacheHit)
                        .errorCount(errorCount).cacheHitRate(cacheRate).build())
                .build();
    }
}