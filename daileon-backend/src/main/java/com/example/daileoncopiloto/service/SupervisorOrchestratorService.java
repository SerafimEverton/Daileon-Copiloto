package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.entity.TaskContract;
import org.springframework.stereotype.Service;

@Service
public class SupervisorOrchestratorService {

    private final TaskContractService taskContractService;
    private final AgentReaderService agentReaderService;
    private final AgentExecutorService agentExecutorService;
    private final AgentReviewerService agentReviewerService;

    public SupervisorOrchestratorService(TaskContractService taskContractService,
                                         AgentReaderService agentReaderService,
                                         AgentExecutorService agentExecutorService,
                                         AgentReviewerService agentReviewerService) {
        this.taskContractService = taskContractService;
        this.agentReaderService = agentReaderService;
        this.agentExecutorService = agentExecutorService;
        this.agentReviewerService = agentReviewerService;
    }

    public TaskContract executeContract(Long contractId){
        TaskContract contract = taskContractService.findById(contractId);

        // ✅ AGORA ACEITA RUNNING OU REVIEW (para as re‑tentativas de correção!)
        if(!contract.getStatus().equals("RUNNING") && !contract.getStatus().equals("REVIEW")){
            throw new RuntimeException("Contrato não está liberado para execução! Status atual: " + contract.getStatus());
        }

        String readerResult = agentReaderService.readDocument(contract.getUserRequest());
        String executorResult = agentExecutorService.executeTask(contract.getAgreedScope());
        String reviewerResult = agentReviewerService.reviewResult(executorResult, contract.getAgreedScope());

        String finalResult = readerResult + "\n" + executorResult + "\n" + reviewerResult;

        if(reviewerResult.contains("REJEITADA")){
            contract.setCurrentCorrections(contract.getCurrentCorrections() + 1);
            if(contract.getCurrentCorrections() >= contract.getMaxCorrections()){
                finalResult = finalResult + "\n🚫 LIMITE DE CORREÇÕES ATINGIDO!";
                contract.setStatus("REJECTED");
            }else{
                finalResult = finalResult + "\n🔁 VAMOS TENTAR NOVAMENTE!";
                contract.setStatus("REVIEW");
            }
        }else{
            contract.setStatus("FINISHED");
        }

        contract.setAgentResult(finalResult);
        return taskContractService.save(contract);
    }
}