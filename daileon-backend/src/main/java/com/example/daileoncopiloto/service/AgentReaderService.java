package com.example.daileoncopiloto.service;

import org.springframework.stereotype.Service;

@Service
public class AgentReaderService {

    public String readDocument(String documentText){
        return "📖 AGENTE LEITOR: Resumo do documento -> " + documentText;
    }
}