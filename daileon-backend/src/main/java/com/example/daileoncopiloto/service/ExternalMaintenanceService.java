package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.ExternalMaintenanceRequest;
import com.example.daileoncopiloto.dto.ExternalMaintenanceResponse;
import com.example.daileoncopiloto.entity.ExternalMaintenance;
import com.example.daileoncopiloto.entity.WorkOrder;
import com.example.daileoncopiloto.repository.ExternalMaintenanceRepository;
import com.example.daileoncopiloto.repository.WorkOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class ExternalMaintenanceService {
    private final ExternalMaintenanceRepository maintenances;
    private final WorkOrderRepository workOrders;

    public ExternalMaintenanceService(
            ExternalMaintenanceRepository maintenances,
            WorkOrderRepository workOrders
    ) {
        this.maintenances = maintenances;
        this.workOrders = workOrders;
    }

    public ExternalMaintenanceResponse create(
            Long workOrderId,
            ExternalMaintenanceRequest request
    ) {
        WorkOrder workOrder = findWorkOrder(workOrderId);

        ExternalMaintenance maintenance = new ExternalMaintenance(
                workOrder,
                normalizeOptionalText(request.providerName()),
                request.serviceDescription().trim(),
                normalizeOptionalText(request.partsDescription()),
                request.serviceDate() == null ? LocalDate.now() : request.serviceDate()
        );

        return toResponse(maintenances.save(maintenance));
    }

    @Transactional(readOnly = true)
    public List<ExternalMaintenanceResponse> listByWorkOrder(Long workOrderId) {
        WorkOrder workOrder = findWorkOrder(workOrderId);

        return maintenances
                .findAllByWorkOrderOrderByServiceDateDescCreatedAtDesc(workOrder)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private WorkOrder findWorkOrder(Long id) {
        return workOrders.findById(id).orElseThrow(() ->
                new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Ordem de Serviço não encontrada."
                ));
    }

    private String normalizeOptionalText(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private ExternalMaintenanceResponse toResponse(ExternalMaintenance maintenance) {
        return new ExternalMaintenanceResponse(
                maintenance.getId(),
                maintenance.getWorkOrder().getId(),
                maintenance.getProviderName(),
                maintenance.getServiceDescription(),
                maintenance.getPartsDescription(),
                maintenance.getServiceDate(),
                maintenance.getCreatedAt()
        );
    }
}