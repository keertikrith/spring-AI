package com.example.SpringAI.controller;

import com.example.SpringAI.model.ChatRequest;
import com.example.SpringAI.model.ChatResponse;
import com.example.SpringAI.service.GeminiService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;

@Controller
public class AiController {

    private static final Logger logger = LoggerFactory.getLogger(AiController.class);
    private final GeminiService geminiService;

    public AiController(GeminiService geminiService) {
        this.geminiService = geminiService;
    }

    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("chatRequest", new ChatRequest());
        return "index";
    }

    @PostMapping("/api/chat")
    @ResponseBody
    public ChatResponse chat(@RequestParam String message, @RequestParam(defaultValue = "chat") String mode) {
        try {
            logger.info("Chat API endpoint called - mode: {}, message length: {} characters", mode, message.length());
            logger.debug("Chat request - message: {}", message);
            String reply = switch (mode) {
                case "recipe" -> geminiService.generateRecipe(message);
                case "code" -> geminiService.explainCode(message);
                default -> geminiService.chat(message);
            };
            logger.info("Chat API - LLM response received successfully for mode: {}, response length: {} characters", mode, reply.length());
            ChatResponse response = new ChatResponse(reply, mode, true, null);
            logger.debug("Returning chat response: {}", response);
            return response;
        } catch (Exception e) {
            logger.error("Error in chat API - mode: {}, error message: {}", mode, e.getMessage(), e);
            return new ChatResponse(null, mode, false, e.getMessage());
        }
    }

    @PostMapping("/api/translate")
    @ResponseBody
    public ChatResponse translate(@RequestParam String text, @RequestParam String targetLanguage) {
        try {
            logger.info("Translate API endpoint called - target language: {}, text length: {} characters", targetLanguage, text.length());
            logger.debug("Translation request - text: {}", text);
            String reply = geminiService.translateText(text, targetLanguage);
            logger.info("Translate API - LLM response received successfully, response length: {} characters", reply.length());
            ChatResponse response = new ChatResponse(reply, "translate", true, null);
            logger.debug("Returning translation response: {}", response);
            return response;
        } catch (Exception e) {
            logger.error("Error in translate API - target language: {}, error message: {}", targetLanguage, e.getMessage(), e);
            return new ChatResponse(null, "translate", false, e.getMessage());
        }
    }
}
