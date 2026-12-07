package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.entity.TaskContract;
import com.example.daileoncopiloto.repository.TaskContractRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskContractService {

    private final TaskContractRepository repository;

    public TaskContractService(TaskContractRepository repository) {
        this.repository = repository;
    }

    public TaskContract createContract(String userRequest, String agreedScope){
        TaskContract contract = new TaskContract();
        contract.setUserRequest(userRequest);
        contract.setAgreedScope(agreedScope);
        contract.setStatus("PENDING_APPROVAL");
        contract.setMaxCorrections(2);
        contract.setCurrentCorrections(0);
        return repository.save(contract);
    }

    public List<TaskContract> findAll() {
        return repository.findAllByOrderByCreatedAtDesc();
    }

    public TaskContract findById(Long id){
        return repository.findById(id).orElseThrow();
    }

    public TaskContract save(TaskContract contract){
        return repository.save(contract);
    }
}