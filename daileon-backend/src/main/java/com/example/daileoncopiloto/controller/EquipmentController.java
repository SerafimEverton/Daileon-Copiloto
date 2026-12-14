package com.example.daileoncopiloto.controller;

import com.example.daileoncopiloto.dto.EquipmentCreateRequest;
import com.example.daileoncopiloto.dto.EquipmentResponse;
import com.example.daileoncopiloto.service.EquipmentService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/equipment")
public class EquipmentController {
    private final EquipmentService service;
    public EquipmentController(EquipmentService service) { this.service = service; }

    @PostMapping
    public EquipmentResponse create(@Valid @RequestBody EquipmentCreateRequest request) { return service.create(request); }

    @GetMapping
    public List<EquipmentResponse> list() { return service.list(); }

    @GetMapping("/{id}")
    public EquipmentResponse get(@PathVariable Long id) { return service.get(id); }
}
