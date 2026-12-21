package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.WorkOrderSuggestionRequest;
import com.example.daileoncopiloto.dto.WorkOrderSuggestionResponse;
import com.example.daileoncopiloto.entity.WorkOrderPriority;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class WorkOrderSuggestionService {
    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;

    public WorkOrderSuggestionService(
            RestClient.Builder restClientBuilder,
            ObjectMapper objectMapper,
            @Value("${gemini.api.key:}") String apiKey,
            @Value("${gemini.api.model:gemini-3.5-flash-lite}") String model) {
        this.restClient = restClientBuilder
                .baseUrl("https://generativelanguage.googleapis.com")
                .build();
        this.objectMapper = objectMapper;
        this.apiKey = apiKey;
        this.model = model;
    }

    public WorkOrderSuggestionResponse suggest(WorkOrderSuggestionRequest request) {
        if (apiKey == null || apiKey.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "O serviço de sugestões de IA não está configurado.");
        }

        String prompt = """
                Analise a descrição técnica abaixo para uma ordem de serviço de equipamento.
                Não invente sintomas, causas, reparos ou dados que não estejam descritos.
                Sugira uma descrição clara e objetiva, preservando apenas as informações fornecidas.
                Sugira uma prioridade: LOW, NORMAL, HIGH ou CRITICAL.
                Não inclua dados pessoais nem informações de pacientes.
                Retorne somente um objeto JSON com estas propriedades:
                suggestedDescription (string), suggestedPriority (uma das prioridades indicadas),
                reason (string curta explicando a prioridade).

                Descrição recebida:
                %s
                """.formatted(request.description().trim());

        Map<String, Object> body = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(Map.of("text", prompt)))),
                "generationConfig", Map.of(
                        "responseMimeType", "application/json",
                        "temperature", 0.2));

        String responseBody;
        try {
            responseBody = restClient.post()
                    .uri("/v1beta/models/{model}:generateContent", model)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .body(String.class);
        } catch (RestClientException e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Não foi possível obter uma sugestão da IA.");
        }

        try {
            JsonNode response = objectMapper.readTree(responseBody);
            String generatedText = response.path("candidates")
                    .path(0)
                    .path("content")
                    .path("parts")
                    .path(0)
                    .path("text")
                    .asText();

            if (generatedText.isBlank()) {
                throw new IllegalArgumentException("Resposta vazia da IA.");
            }

            WorkOrderSuggestionResponse suggestion =
                    objectMapper.readValue(generatedText, WorkOrderSuggestionResponse.class);

            if (suggestion.suggestedDescription() == null
                    || suggestion.suggestedDescription().isBlank()
                    || suggestion.suggestedDescription().length() > 2000
                    || suggestion.suggestedPriority() == null
                    || suggestion.reason() == null
                    || suggestion.reason().isBlank()) {
                throw new IllegalArgumentException("Resposta incompleta da IA.");
            }

            return new WorkOrderSuggestionResponse(
                    suggestion.suggestedDescription().trim(),
                    suggestion.suggestedPriority(),
                    suggestion.reason().trim());
        } catch (Exception e) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "A IA retornou uma resposta que não pôde ser interpretada.");
        }
    }
}