package com.example.daileoncopiloto.controller;

import com.example.daileoncopiloto.entity.TaskContract;
import com.example.daileoncopiloto.service.SupervisorOrchestratorService;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orchestrator")
public class OrchestratorController {

    private final SupervisorOrchestratorService orchestratorService;

    public OrchestratorController(SupervisorOrchestratorService orchestratorService) {
        this.orchestratorService = orchestratorService;
    }

    @PostMapping("/start/{contractId}")
    public TaskContract startExecution(@PathVariable Long contractId){
        return orchestratorService.executeContract(contractId);
    }
}