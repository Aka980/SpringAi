package com.example.chatbot.validator;

import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class PromptSafetyValidator {

    private static final List<String> BLOCKED_KEYWORDS = List.of(
            "sexual", "porn", "hack", "illegal", "fraud", "scam",
            "weapon", "violence", "suicide", "harm"
    );

    public boolean isSafe(String prompt) {
        if (prompt == null || prompt.isBlank()) {
            return true;
        }
        
        String lowerCasePrompt = prompt.toLowerCase();
        for (String keyword : BLOCKED_KEYWORDS) {
            if (lowerCasePrompt.contains(keyword)) {
                return false;
            }
        }
        return true;
    }
}
