package com.example.daileoncopiloto.controller;

import com.example.daileoncopiloto.entity.TaskContract;
import com.example.daileoncopiloto.service.TaskContractService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/contracts")
public class TaskcontractController {

    private final TaskContractService service;

    public TaskcontractController(TaskContractService service) {
        this.service = service;
    }

    @PostMapping
    public TaskContract create(@Valid @RequestBody CreateContractRequest request) {
        return service.createContract(request.userRequest(), request.agreedScope());
    }

    @GetMapping
    public List<TaskContract> listAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public TaskContract getOne(@PathVariable Long id) {
        return service.findById(id);
    }

    @PutMapping("/{id}")
    public TaskContract update(@PathVariable Long id, @RequestBody UpdateContractRequest request) {
        TaskContract saved = service.findById(id);
        if (request.status() != null) {
            saved.setStatus(request.status());
        }
        if (request.currentCorrections() != null) {
            saved.setCurrentCorrections(request.currentCorrections());
        }
        if (request.agentResult() != null) {
            saved.setAgentResult(request.agentResult());
        }
        return service.save(saved);
    }

    public record CreateContractRequest(
            @jakarta.validation.constraints.NotBlank String userRequest,
            @jakarta.validation.constraints.NotBlank String agreedScope) {
    }

    public record UpdateContractRequest(String status, Integer currentCorrections, String agentResult) {
    }
}