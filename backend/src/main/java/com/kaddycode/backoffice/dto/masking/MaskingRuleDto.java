package com.kaddycode.backoffice.dto.masking;

import com.kaddycode.backoffice.domain.entity.MaskingRule;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

public class MaskingRuleDto {

    @Getter @Setter
    public static class Request {
        @NotBlank
        private String name;

        @NotBlank
        private String pattern;

        @NotBlank
        private String replacement;

        private String description;

        private boolean enabled = true;

        private int priority = 0;

        @NotNull
        private MaskingRule.RuleType ruleType = MaskingRule.RuleType.CUSTOM;
    }

    @Getter @Setter
    public static class Response {
        private Long id;
        private String name;
        private String pattern;
        private String replacement;
        private String description;
        private boolean enabled;
        private int priority;
        private MaskingRule.RuleType ruleType;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public static Response from(MaskingRule rule) {
            Response res = new Response();
            res.id          = rule.getId();
            res.name        = rule.getName();
            res.pattern     = rule.getPattern();
            res.replacement = rule.getReplacement();
            res.description = rule.getDescription();
            res.enabled     = rule.isEnabled();
            res.priority    = rule.getPriority();
            res.ruleType    = rule.getRuleType();
            res.createdAt   = rule.getCreatedAt();
            res.updatedAt   = rule.getUpdatedAt();
            return res;
        }
    }

    // 마스킹 테스트용
    @Getter @Setter
    public static class TestRequest {
        @NotBlank
        private String text;
    }

    @Getter @Setter
    public static class TestResponse {
        private String original;
        private String masked;
        private int appliedRules;

        public TestResponse(String original, String masked, int appliedRules) {
            this.original     = original;
            this.masked       = masked;
            this.appliedRules = appliedRules;
        }
    }
}