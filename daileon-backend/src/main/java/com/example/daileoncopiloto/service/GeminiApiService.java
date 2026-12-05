package com.example.daileoncopiloto.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class GeminiApiService {

    private final RestClient restClient;
    private final String apiKey;
    private final String model;

    public GeminiApiService(RestClient.Builder restClientBuilder,
                            @Value("${gemini.api.key:}") String apiKey,
                            @Value("${gemini.api.model:gemini-3.5-flash-lite}") String model) {
        this.restClient = restClientBuilder
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
        this.apiKey = apiKey;
        this.model = model;
    }

    public String generate(String prompt) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new IllegalStateException(
                    "A variável de ambiente GEMINI_API_KEY não está definida.");
        }

        JsonNode response = restClient.post()
                .uri("/v1beta/models/{model}:generateContent", model)
                .header("x-goog-api-key", apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .body(Map.of("contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))
                )))
                .retrieve()
                .body(JsonNode.class);

        if (response == null) {
            throw new IllegalStateException("A API Gemini retornou uma resposta vazia.");
        }

        List<String> textParts = new ArrayList<>();
        for (JsonNode candidate : response.path("candidates")) {
            for (JsonNode part : candidate.path("content").path("parts")) {
                String text = part.path("text").asText();
                if (!text.isBlank()) {
                    textParts.add(text);
                }
            }
        }

        if (textParts.isEmpty()) {
            throw new IllegalStateException("A API Gemini não retornou texto para o prompt.");
        }

        return String.join("\n", textParts);
    }
}
