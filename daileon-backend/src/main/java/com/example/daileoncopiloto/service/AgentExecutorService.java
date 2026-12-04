package com.example.daileoncopiloto.service;

import org.springframework.stereotype.Service;

@Service
public class AgentExecutorService {

    public String executeTask(String scopeAgreed){
        return "⚙️ AGENTE EXECUTOR: Executando a tarefa respeitando o escopo: " + scopeAgreed;
    }
}