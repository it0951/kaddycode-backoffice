package com.ustracode.backoffice.service;

import com.ustracode.backoffice.domain.entity.MaskingRule;
import com.ustracode.backoffice.dto.common.PageResponse;
import com.ustracode.backoffice.dto.masking.MaskingRuleDto;
import com.ustracode.backoffice.repository.MaskingRuleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class MaskingService {

    private final MaskingRuleRepository maskingRuleRepository;

    public List<MaskingRuleDto.Response> getAllRules() {
        return maskingRuleRepository.findAllByOrderByPriorityAsc()
                .stream().map(MaskingRuleDto.Response::from).collect(Collectors.toList());
    }

    public PageResponse<MaskingRuleDto.Response> getRulesPaged(
            int page, int size, String keyword, String ruleType, Boolean enabled) {
        Pageable pageable = PageRequest.of(page, size);
        MaskingRule.RuleType ruleTypeEnum = (ruleType == null || ruleType.isBlank())
                ? null
                : MaskingRule.RuleType.valueOf(ruleType);
        return PageResponse.from(
                maskingRuleRepository.searchWithFilter(keyword, ruleTypeEnum, enabled, pageable)
                        .map(MaskingRuleDto.Response::from)
        );
    }

    public List<MaskingRuleDto.Response> getEnabledRules() {
        return maskingRuleRepository.findByEnabledTrueOrderByPriorityAsc()
                .stream().map(MaskingRuleDto.Response::from).collect(Collectors.toList());
    }

    public MaskingRuleDto.Response getRule(Long id) {
        MaskingRule rule = maskingRuleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("마스킹 규칙을 찾을 수 없습니다: " + id));
        return MaskingRuleDto.Response.from(rule);
    }

    @Transactional
    public MaskingRuleDto.Response createRule(MaskingRuleDto.Request request) {
        MaskingRule rule = MaskingRule.builder()
                .name(request.getName()).pattern(request.getPattern())
                .replacement(request.getReplacement()).description(request.getDescription())
                .enabled(request.isEnabled()).priority(request.getPriority())
                .ruleType(request.getRuleType()).build();
        return MaskingRuleDto.Response.from(maskingRuleRepository.save(rule));
    }

    @Transactional
    public MaskingRuleDto.Response updateRule(Long id, MaskingRuleDto.Request request) {
        MaskingRule rule = maskingRuleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("마스킹 규칙을 찾을 수 없습니다: " + id));
        rule.setName(request.getName()); rule.setPattern(request.getPattern());
        rule.setReplacement(request.getReplacement()); rule.setDescription(request.getDescription());
        rule.setEnabled(request.isEnabled()); rule.setPriority(request.getPriority());
        rule.setRuleType(request.getRuleType());
        return MaskingRuleDto.Response.from(maskingRuleRepository.save(rule));
    }

    @Transactional
    public void deleteRule(Long id) { maskingRuleRepository.deleteById(id); }

    @Transactional
    public MaskingRuleDto.Response toggleEnabled(Long id) {
        MaskingRule rule = maskingRuleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("마스킹 규칙을 찾을 수 없습니다: " + id));
        rule.setEnabled(!rule.isEnabled());
        return MaskingRuleDto.Response.from(maskingRuleRepository.save(rule));
    }

    public MaskingRuleDto.TestResponse applyMasking(String text) {
        List<MaskingRule> rules = maskingRuleRepository.findByEnabledTrueOrderByPriorityAsc();
        String masked = text;
        int appliedCount = 0;
        for (MaskingRule rule : rules) {
            try {
                String after = masked.replaceAll(rule.getPattern(), rule.getReplacement());
                if (!after.equals(masked)) { appliedCount++; masked = after; }
            } catch (Exception e) {
                log.warn("Invalid masking pattern '{}': {}", rule.getPattern(), e.getMessage());
            }
        }
        return new MaskingRuleDto.TestResponse(text, masked, appliedCount);
    }

    @Transactional
    public void initDefaultRules() {
        if (maskingRuleRepository.count() > 0) return;
        List<MaskingRule> defaults = List.of(
                MaskingRule.builder().name("주민등록번호").pattern("\\d{6}-[1-4]\\d{6}").replacement("******-*******").description("주민등록번호 자동 마스킹").enabled(true).priority(1).ruleType(MaskingRule.RuleType.AUTO).build(),
                MaskingRule.builder().name("휴대폰번호").pattern("01[0-9]-?\\d{3,4}-?\\d{4}").replacement("***-****-****").description("국내 전화번호 자동 마스킹").enabled(true).priority(2).ruleType(MaskingRule.RuleType.AUTO).build(),
                MaskingRule.builder().name("이메일").pattern("[a-zA-Z0-9._%+\\-]+@[a-zA-Z0-9.\\-]+\\.[a-zA-Z]{2,}").replacement("[EMAIL MASKED]").description("이메일 주소 자동 마스킹").enabled(true).priority(3).ruleType(MaskingRule.RuleType.AUTO).build(),
                MaskingRule.builder().name("신용카드번호").pattern("\\d{4}-?\\d{4}-?\\d{4}-?\\d{4}").replacement("****-****-****-****").description("신용카드 번호 자동 마스킹").enabled(true).priority(4).ruleType(MaskingRule.RuleType.AUTO).build(),
                MaskingRule.builder().name("IP주소").pattern("\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b").replacement("[IP MASKED]").description("IP 주소 자동 마스킹").enabled(false).priority(5).ruleType(MaskingRule.RuleType.AUTO).build()
        );
        maskingRuleRepository.saveAll(defaults);
        log.info("Default masking rules initialized: {} rules", defaults.size());
    }
}