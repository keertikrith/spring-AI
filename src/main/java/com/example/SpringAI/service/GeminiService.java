package com.example.SpringAI.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class GeminiService {

    private static final Logger logger = LoggerFactory.getLogger(GeminiService.class);
    private final ChatClient chatClient;

    public GeminiService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public String chat(String userMessage) {
        logger.info("Chat request received - message: {}", userMessage);
        String response = chatClient.prompt()
                .user(userMessage)
                .call()
                .content();
        logger.info("Chat response from LLM - response: {}", response);
        return response;
    }

    public String generateRecipe(String ingredients) {
        String prompt = """
                You are a professional chef. Create a detailed recipe using these ingredients: %s.
                Format your response with:
                - Recipe Name
                - Prep Time & Cook Time
                - Ingredients list with measurements
                - Step-by-step instructions
                - Serving suggestions
                """.formatted(ingredients);
        logger.info("Recipe generation request - ingredients: {}", ingredients);
        logger.debug("Recipe prompt being sent to LLM: {}", prompt);
        String response = chatClient.prompt()
                .user(prompt)
                .call()
                .content();
        logger.info("Recipe response from LLM - response length: {} characters", response != null ? response.length() : 0);
        logger.debug("Recipe response content: {}", response);
        return response;
    }

    public String explainCode(String code) {
        String prompt = """
                You are an expert software engineer. Analyze the following code and provide:
                - What the code does (summary)
                - Line-by-line or block-by-block explanation
                - Potential issues or improvements
                - Time & space complexity if applicable
                
                Code:
                ```
                %s
                ```
                """.formatted(code);
        logger.info("Code explanation request - code length: {} characters", code.length());
        logger.debug("Code prompt being sent to LLM: {}", prompt);
        String response = chatClient.prompt()
                .user(prompt)
                .call()
                .content();
        logger.info("Code explanation response from LLM - response length: {} characters", response != null ? response.length() : 0);
        logger.debug("Code explanation response: {}", response);
        return response;
    }

    public String translateText(String text, String targetLanguage) {
        String prompt = """
                Translate the following text to %s. Return only the translated text, nothing else.
                
                Text: %s
                """.formatted(targetLanguage, text);
        logger.info("Translation request - target language: {}, text length: {} characters", targetLanguage, text.length());
        logger.debug("Translation prompt being sent to LLM: {}", prompt);
        String response = chatClient.prompt()
                .user(prompt)
                .call()
                .content();
        logger.info("Translation response from LLM - response length: {} characters", response != null ? response.length() : 0);
        logger.debug("Translation response: {}", response);
        return response;
    }
}
