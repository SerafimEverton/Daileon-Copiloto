// package com.example.daileoncopiloto.controller;

// import com.example.daileoncopiloto.dto.WorkOrderNoteRequest;
// import com.example.daileoncopiloto.dto.WorkOrderCreateRequest;
// import com.example.daileoncopiloto.dto.WorkOrderResponse;
// import com.example.daileoncopiloto.dto.WorkOrderStatusRequest;
// import com.example.daileoncopiloto.dto.WorkOrderAgendaResponse;
// import com.example.daileoncopiloto.service.WorkOrderService;
// import jakarta.validation.Valid;
// import org.springframework.web.bind.annotation.*;
// import java.util.List;

// @RestController
// @RequestMapping("/api/work-orders")
// public class WorkOrderController {
//     private final WorkOrderService service;

//     public WorkOrderController(WorkOrderService service) {
//         this.service = service;
//     }

//     @PostMapping
//     public WorkOrderResponse create(@Valid @RequestBody WorkOrderCreateRequest request) {
//         return service.create(request);
//     }

//     @GetMapping
//     public List<WorkOrderResponse> list() {
//         return service.list();
//     }

//     @GetMapping("/agenda")
//     public WorkOrderAgendaResponse agenda() {
//         return service.agenda();
//     }

//     @GetMapping("/{id}")
//     public WorkOrderResponse get(@PathVariable Long id) {
//         return service.get(id);
//     }

//     @PatchMapping("/{id}/status")
//     public WorkOrderResponse changeStatus(@PathVariable Long id, @Valid @RequestBody WorkOrderStatusRequest request) {
//         return service.changeStatus(id, request.status(), request.note());
//     }

//     @PostMapping("/{id}/notes")
//     public WorkOrderResponse addObservation(@PathVariable Long id, @Valid @RequestBody WorkOrderNoteRequest request) {
//         return service.addObservation(id, request.note());
//     }
// }

package com.example.daileoncopiloto.controller;

import com.example.daileoncopiloto.dto.WorkOrderAgendaResponse;
import com.example.daileoncopiloto.dto.WorkOrderCreateRequest;
import com.example.daileoncopiloto.dto.WorkOrderNoteRequest;
import com.example.daileoncopiloto.dto.WorkOrderResponse;
import com.example.daileoncopiloto.dto.WorkOrderStatusRequest;
import com.example.daileoncopiloto.dto.WorkOrderSuggestionRequest;
import com.example.daileoncopiloto.dto.WorkOrderSuggestionResponse;
import com.example.daileoncopiloto.service.WorkOrderService;
import com.example.daileoncopiloto.service.WorkOrderSuggestionService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.UUID;

import java.util.List;

@RestController
@RequestMapping("/api/work-orders")
public class WorkOrderController {
    private final WorkOrderService service;
    private final WorkOrderSuggestionService suggestionService;

    public WorkOrderController(
            WorkOrderService service,
            WorkOrderSuggestionService suggestionService) {
        this.service = service;
        this.suggestionService = suggestionService;
    }

    @PostMapping
    public WorkOrderResponse create(
            @Valid @RequestBody WorkOrderCreateRequest request,
            @RequestHeader(value = "Idempotency-Key", required = false) UUID clientRequestId) {
        return service.create(request, clientRequestId);
    }

    @GetMapping
    public List<WorkOrderResponse> list() {
        return service.list();
    }

    @GetMapping("/agenda")
    public WorkOrderAgendaResponse agenda() {
        return service.agenda();
    }

    @PostMapping("/suggestions")
    public WorkOrderSuggestionResponse suggest(
            @Valid @RequestBody WorkOrderSuggestionRequest request) {
        return suggestionService.suggest(request);
    }

    @GetMapping("/{id}")
    public WorkOrderResponse get(@PathVariable Long id) {
        return service.get(id);
    }

    @PatchMapping("/{id}/status")
    public WorkOrderResponse changeStatus(
            @PathVariable Long id,
            @Valid @RequestBody WorkOrderStatusRequest request) {
        return service.changeStatus(id, request.status(), request.note());
    }

    @PostMapping("/{id}/notes")
    public WorkOrderResponse addObservation(
            @PathVariable Long id,
            @Valid @RequestBody WorkOrderNoteRequest request) {
        return service.addObservation(id, request.note());
    }
}