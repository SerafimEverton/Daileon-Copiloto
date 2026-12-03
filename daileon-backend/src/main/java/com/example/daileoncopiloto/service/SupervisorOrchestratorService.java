package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.entity.TaskContract;
import org.springframework.stereotype.Service;

@Service
public class SupervisorOrchestratorService {

    private final TaskContractService taskContractService;

    public SupervisorOrchestratorService(TaskContractService taskContractService) {
        this.taskContractService = taskContractService;
    }

    public TaskContract executeContract(Long contractId){
        TaskContract contract = taskContractService.findById(contractId);

        if(!contract.getStatus().equals("RUNNING")){
            throw new RuntimeException("Contrato ainda não foi aprovado para execução!");
        }

        // Validação do escopo (o coração do nosso método PACE)
        String validationResult = validateScope(contract.getUserRequest(), contract.getAgreedScope());

        // Aqui futuramente vamos chamar os agentes Leitor, Executor e Cobrador
        String finalResult = "✅ Validação do escopo concluída! " + validationResult;

        contract.setAgentResult(finalResult);
        contract.setStatus("FINISHED");

        return taskContractService.save(contract);
    }

    private String validateScope(String userRequest, String agreedScope){
        return "Solicitação do usuário: " + userRequest + " | Escopo acordado: " + agreedScope;
    }
}