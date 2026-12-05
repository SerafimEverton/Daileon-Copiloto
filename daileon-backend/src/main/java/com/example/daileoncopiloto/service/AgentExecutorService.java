package com.example.daileoncopiloto.service;

import org.springframework.stereotype.Service;

@Service
public class AgentExecutorService {

    private final GeminiApiService geminiApiService;

    public AgentExecutorService(GeminiApiService geminiApiService) {
        this.geminiApiService = geminiApiService;
    }

    public String executeTask(String scopeAgreed){
        return geminiApiService.generate("""
                Você é o agente executor do Daileon. Produza uma resposta ou solução em
                português que cumpra o escopo acordado. Não afirme ter executado ações
                externas ou alterado arquivos; apenas apresente o resultado solicitado.

                Escopo acordado:
                %s
                """.formatted(scopeAgreed));
    }
}