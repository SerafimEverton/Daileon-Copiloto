package com.example.daileoncopiloto.controller;

import com.example.daileoncopiloto.dto.ExternalMaintenanceRequest;
import com.example.daileoncopiloto.dto.ExternalMaintenanceResponse;
import com.example.daileoncopiloto.service.ExternalMaintenanceService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/work-orders/{workOrderId}/external-maintenances")
public class ExternalMaintenanceController {
    private final ExternalMaintenanceService service;

    public ExternalMaintenanceController(ExternalMaintenanceService service) {
        this.service = service;
    }

    @PostMapping
    public ExternalMaintenanceResponse create(
            @PathVariable Long workOrderId,
            @Valid @RequestBody ExternalMaintenanceRequest request
    ) {
        return service.create(workOrderId, request);
    }

    @GetMapping
    public List<ExternalMaintenanceResponse> listByWorkOrder(
            @PathVariable Long workOrderId
    ) {
        return service.listByWorkOrder(workOrderId);
    }
}