package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.*;
import com.example.daileoncopiloto.entity.*;
import com.example.daileoncopiloto.repository.WorkOrderRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.UUID;
import com.example.daileoncopiloto.repository.WorkOrderEventRepository;

@Service
@Transactional
public class WorkOrderService {
    private final WorkOrderRepository workOrders;
    private final WorkOrderEventRepository workOrderEvents;
    private final EquipmentService equipmentService;

    public WorkOrderService(
        WorkOrderRepository workOrders,
        EquipmentService equipmentService,
        WorkOrderEventRepository workOrderEvents) {
    this.workOrders = workOrders;
    this.equipmentService = equipmentService;
    this.workOrderEvents = workOrderEvents;
}

    public WorkOrderResponse create(WorkOrderCreateRequest request) {
        return create(request, null);
    }

    public WorkOrderResponse create(WorkOrderCreateRequest request, UUID clientRequestId) {
        if (clientRequestId != null) {
            var existing = workOrders.findByClientRequestId(clientRequestId);
            if (existing.isPresent()) {
                return toResponse(existing.get());
            }
        }

        Equipment equipment = equipmentService.findEquipment(request.equipmentId());
        String title = request.title() == null || request.title().isBlank()
                ? null
                : request.title().trim();

        WorkOrder order = new WorkOrder(
                equipment,
                title,
                request.description().trim(),
                request.priority() == null ? WorkOrderPriority.NORMAL : request.priority(),
                request.plannedDate(),
                clientRequestId);

        order.addEvent(new WorkOrderEvent(null, WorkOrderStatus.OPEN, "OS aberta"));
        return toResponse(workOrders.save(order));
    }

    @Transactional(readOnly = true)
    public List<WorkOrderResponse> list() {
        return workOrders.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public WorkOrderAgendaResponse agenda() {
        LocalDate today = LocalDate.now(ZoneId.of("America/Sao_Paulo"));

        List<WorkOrder> plannedOrders = workOrders.findAllByOrderByCreatedAtDesc().stream()
                .filter(order -> order.getStatus() == WorkOrderStatus.OPEN
                        || order.getStatus() == WorkOrderStatus.IN_PROGRESS
                        || order.getStatus() == WorkOrderStatus.WAITING_PARTS)
                .filter(order -> order.getPlannedDate() != null)
                .sorted(Comparator.comparing(WorkOrder::getPlannedDate))
                .toList();

        return new WorkOrderAgendaResponse(
                plannedOrders.stream()
                        .filter(order -> order.getPlannedDate().isBefore(today))
                        .map(this::toResponse)
                        .toList(),
                plannedOrders.stream()
                        .filter(order -> order.getPlannedDate().isEqual(today))
                        .map(this::toResponse)
                        .toList(),
                plannedOrders.stream()
                        .filter(order -> order.getPlannedDate().isAfter(today))
                        .map(this::toResponse)
                        .toList());
    }

    @Transactional(readOnly = true)
    public WorkOrderResponse get(Long id) {
        return toResponse(find(id));
    }

    public WorkOrderResponse changeStatus(Long id, WorkOrderStatus newStatus, String note) {
        WorkOrder order = find(id);
        WorkOrderStatus oldStatus = order.getStatus();
        if (oldStatus == newStatus) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A OS já está nesse status.");
        }
        if (!isAllowed(oldStatus, newStatus)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Transição de status não permitida: " + oldStatus + " → " + newStatus + ".");
        }
        order.setStatus(newStatus);
        order.addEvent(new WorkOrderEvent(oldStatus, newStatus,
                note == null || note.isBlank() ? null : note.trim()));
        return toResponse(workOrders.save(order));
    }

    public WorkOrderResponse addObservation(Long id, String note) {
    return addObservation(id, note, null);
}

public WorkOrderResponse addObservation(Long id, String note, UUID clientRequestId) {
    if (note == null || note.isBlank()) {
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A observação não pode ficar vazia.");
    }

    String normalizedNote = note.trim();

    if (clientRequestId != null) {
        var existingEvent = workOrderEvents.findByClientRequestId(clientRequestId);

        if (existingEvent.isPresent()) {
            WorkOrderEvent event = existingEvent.get();

            if (!id.equals(event.getWorkOrder().getId())
                    || !normalizedNote.equals(event.getNote())) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "A chave de idempotência já foi usada em outra observação.");
            }

            return toResponse(event.getWorkOrder());
        }
    }

    WorkOrder order = find(id);
    WorkOrderStatus currentStatus = order.getStatus();

    order.addEvent(new WorkOrderEvent(
            currentStatus,
            currentStatus,
            normalizedNote,
            clientRequestId));
    order.touch();

    return toResponse(workOrders.save(order));
}

    private boolean isAllowed(WorkOrderStatus from, WorkOrderStatus to) {
        return switch (from) {
            case OPEN -> to == WorkOrderStatus.IN_PROGRESS || to == WorkOrderStatus.CANCELLED;
            case IN_PROGRESS -> to == WorkOrderStatus.WAITING_PARTS || to == WorkOrderStatus.COMPLETED
                    || to == WorkOrderStatus.CANCELLED;
            case WAITING_PARTS -> to == WorkOrderStatus.IN_PROGRESS || to == WorkOrderStatus.CANCELLED;
            case COMPLETED, CANCELLED -> false;
        };
    }

    private WorkOrder find(Long id) {
        return workOrders.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Ordem de Serviço não encontrada."));
    }

    private WorkOrderResponse toResponse(WorkOrder w) {
        List<WorkOrderEventResponse> events = w.getEvents().stream()
                .map(e -> new WorkOrderEventResponse(e.getId(), e.getFromStatus(), e.getToStatus(), e.getNote(),
                        e.getCreatedAt()))
                .toList();
        return new WorkOrderResponse(w.getId(), w.getTitle(), w.getEquipment().getId(), w.getEquipment().getAssetTag(),
                w.getEquipment().getName(), w.getDescription(), w.getStatus(), w.getPriority(), w.getPlannedDate(),
                w.getCreatedAt(), w.getUpdatedAt(), events);
    }
}
