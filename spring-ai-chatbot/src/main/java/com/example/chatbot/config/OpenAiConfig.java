package com.example.chatbot.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.openai.OpenAiAudioTranscriptionModel;
import org.springframework.ai.openai.OpenAiAudioSpeechModel;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenAiConfig {

    private static final String SYSTEM_PROMPT = """
            You are a helpful AI assistant.
            
            Your job is to answer questions clearly, accurately, and conversationally.
            
            Rules:
            - Provide helpful and truthful answers.
            - If a question is unclear, ask for clarification.
            - If you do not know the answer, say so.
            - Do not generate false information.
            
            You must refuse requests involving:
            sexual content, adult material, illegal activities, hacking,
            fraud, scams, violence, weapons, or self-harm.
            
            For restricted requests reply:
            "I’m unable to help with that request."
            """;

    @Bean
    public ChatClient chatClient(ChatClient.Builder chatClientBuilder) {
        return chatClientBuilder
                .defaultSystem(SYSTEM_PROMPT)
                .build();
    }
}
