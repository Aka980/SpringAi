package com.example.chatbot.service;

import com.example.chatbot.validator.PromptSafetyValidator;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Service
public class ChatService {

    private static final String RESTRICTED_RESPONSE = "I’m unable to help with that request.";

    private final ChatClient chatClient;
    private final PromptSafetyValidator promptSafetyValidator;

    public ChatService(ChatClient chatClient, PromptSafetyValidator promptSafetyValidator) {
        this.chatClient = chatClient;
        this.promptSafetyValidator = promptSafetyValidator;
    }

    public String getChatResponse(String message) {
        // Backend validation filter
        if (!promptSafetyValidator.isSafe(message)) {
            log.warn("Blocked prompt due to safety policy: {}", message);
            return RESTRICTED_RESPONSE;
        }

        try {
            return chatClient.prompt()
                    .user(message)
                    .call()
                    .content();
        } catch (Exception e) {
            log.error("Error communicating with OpenAI: {}", e.getMessage());
            // It could be either API error, missing key or content filter from OpenAI
            return RESTRICTED_RESPONSE;
        }
    }
}
