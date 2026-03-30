package com.ustracode.backoffice.config;

import com.ustracode.backoffice.domain.entity.Code;
import com.ustracode.backoffice.domain.entity.CodeGroup;
import com.ustracode.backoffice.domain.entity.User;
import com.ustracode.backoffice.repository.CodeGroupRepository;
import com.ustracode.backoffice.repository.CodeRepository;
import com.ustracode.backoffice.repository.UserRepository;
import com.ustracode.backoffice.service.MaskingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final MaskingService maskingService;
    private final CodeGroupRepository codeGroupRepository;
    private final CodeRepository codeRepository;

    @Value("${admin.email}")
    private String adminEmail;

    @Value("${admin.password}")
    private String adminPassword;

    @Value("${admin.name}")
    private String adminName;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        initAdminUser();
        initMaskingRules();
        initCodeGroups();
    }

    private void initAdminUser() {
        if (userRepository.findByEmail(adminEmail).isEmpty()) {
            User admin = User.builder()
                    .email(adminEmail)
                    .password(passwordEncoder.encode(adminPassword))
                    .name(adminName)
                    .role(User.Role.ADMIN)
                    .active(true)
                    .build();
            userRepository.save(admin);
            log.info("Admin user created: {}", adminEmail);
        }
    }

    private void initMaskingRules() {
        maskingService.initDefaultRules();
    }

    // ── 코드 그룹 초기화 ──────────────────────────────────────────
    private void initCodeGroups() {
        initUserRoleGroup();
        initMaskingRuleTypeGroup();
        initAiProviderGroup();
        initAiModelGroup();
    }

    private void initUserRoleGroup() {
        if (codeGroupRepository.existsByGroupCode("USER_ROLE")) return;
        CodeGroup group = codeGroupRepository.save(CodeGroup.builder()
                .groupCode("USER_ROLE")
                .groupName("사용자 역할")
                .description("BackOffice 사용자 역할 코드")
                .sortOrder(1)
                .active(true)
                .build());
        saveCode(group, "ADMIN",  "관리자",    "시스템 전체 관리 권한", 1);
        saveCode(group, "USER",   "일반사용자", "일반 조회/사용 권한",   2);
        saveCode(group, "VIEWER", "뷰어",      "읽기 전용 권한",        3);
        log.info("[DataInitializer] USER_ROLE 코드 초기화 완료");
    }

    private void initMaskingRuleTypeGroup() {
        if (codeGroupRepository.existsByGroupCode("MASKING_RULE_TYPE")) return;
        CodeGroup group = codeGroupRepository.save(CodeGroup.builder()
                .groupCode("MASKING_RULE_TYPE")
                .groupName("마스킹 규칙 유형")
                .description("마스킹 처리 방식 코드")
                .sortOrder(2)
                .active(true)
                .build());
        saveCode(group, "REGEX",   "정규식", "정규표현식 기반 마스킹", 1);
        saveCode(group, "KEYWORD", "키워드", "특정 키워드 기반 마스킹", 2);
        saveCode(group, "PATTERN", "패턴",   "패턴 매칭 기반 마스킹",  3);
        log.info("[DataInitializer] MASKING_RULE_TYPE 코드 초기화 완료");
    }

    private void initAiProviderGroup() {
        if (codeGroupRepository.existsByGroupCode("AI_PROVIDER")) return;
        CodeGroup group = codeGroupRepository.save(CodeGroup.builder()
                .groupCode("AI_PROVIDER")
                .groupName("AI 프로바이더")
                .description("지원하는 AI 서비스 제공사")
                .sortOrder(3)
                .active(true)
                .build());
        saveCode(group, "OLLAMA", "Ollama", "로컬 Ollama 서버",         1);
        saveCode(group, "OPENAI", "OpenAI", "OpenAI GPT 시리즈",        2);
        saveCode(group, "CLAUDE", "Claude", "Anthropic Claude 시리즈",  3);
        saveCode(group, "GEMINI", "Gemini", "Google Gemini 시리즈",     4);
        log.info("[DataInitializer] AI_PROVIDER 코드 초기화 완료");
    }

    private void initAiModelGroup() {
        if (codeGroupRepository.existsByGroupCode("AI_MODEL")) return;
        CodeGroup group = codeGroupRepository.save(CodeGroup.builder()
                .groupCode("AI_MODEL")
                .groupName("AI 모델")
                .description("지원하는 AI 모델 목록")
                .sortOrder(4)
                .active(true)
                .build());
        saveCode(group, "qwen2.5-coder:14b",       "Qwen2.5 Coder 14B",  "Ollama 로컬 코딩 모델",        1);
        saveCode(group, "qwen2.5-coder:7b",        "Qwen2.5 Coder 7B",   "Ollama 로컬 코딩 모델 (경량)", 2);
        saveCode(group, "gpt-4o",                  "GPT-4o",             "OpenAI 최신 멀티모달 모델",    3);
        saveCode(group, "gpt-4o-mini",             "GPT-4o Mini",        "OpenAI 경량 모델",             4);
        saveCode(group, "claude-sonnet-4-20250514", "Claude Sonnet 4",    "Anthropic 최신 모델",          5);
        saveCode(group, "claude-haiku-4-5-20251001","Claude Haiku",       "Anthropic 경량 모델",          6);
        saveCode(group, "gemini-2.0-flash",        "Gemini 2.0 Flash",   "Google 최신 경량 모델",        7);
        saveCode(group, "gemini-1.5-pro",          "Gemini 1.5 Pro",     "Google 고성능 모델",           8);
        log.info("[DataInitializer] AI_MODEL 코드 초기화 완료");
    }

    // ── 공통 헬퍼 ─────────────────────────────────────────────────
    private void saveCode(CodeGroup group, String code, String codeName,
                          String description, int sortOrder) {
        if (!codeRepository.existsByCodeGroupIdAndCode(group.getId(), code)) {
            codeRepository.save(Code.builder()
                    .codeGroup(group)
                    .code(code)
                    .codeName(codeName)
                    .description(description)
                    .sortOrder(sortOrder)
                    .active(true)
                    .build());
        }
    }
}