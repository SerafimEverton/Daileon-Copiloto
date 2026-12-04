package com.example.daileoncopiloto.service;

import org.springframework.stereotype.Service;

@Service
public class AgentReviewerService {

    public String reviewResult(String generatedResult, String agreedScope){
        if(generatedResult.toLowerCase().contains(agreedScope.toLowerCase())){
            return "✅ REVISÃO APROVADA! Resultado está dentro do escopo!";
        }else{
            return "⚠️ REVISÃO REJEITADA! Resultado fugiu do escopo combinado!";
        }
    }
}