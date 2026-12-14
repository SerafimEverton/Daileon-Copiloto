package com.example.daileoncopiloto.service;

import com.example.daileoncopiloto.dto.EquipmentCreateRequest;
import com.example.daileoncopiloto.dto.EquipmentResponse;
import com.example.daileoncopiloto.entity.Equipment;
import com.example.daileoncopiloto.repository.EquipmentRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
@Transactional
public class EquipmentService {
    private final EquipmentRepository repository;

    public EquipmentService(EquipmentRepository repository) { this.repository = repository; }

    public EquipmentResponse create(EquipmentCreateRequest request) {
        String assetTag = request.assetTag().trim().toUpperCase(java.util.Locale.ROOT);
        if (repository.existsByAssetTagIgnoreCase(assetTag)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe um equipamento com esse patrimônio.");
        }
        Equipment saved = repository.save(new Equipment(
                assetTag,
                request.name().trim(),
                clean(request.manufacturer()),
                clean(request.model()),
                clean(request.serialNumber()),
                clean(request.location())));
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<EquipmentResponse> list() {
        return repository.findAllByOrderByCreatedAtDesc().stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public EquipmentResponse get(Long id) { return toResponse(findEquipment(id)); }

    Equipment findEquipment(Long id) {
        return repository.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Equipamento não encontrado."));
    }

    private EquipmentResponse toResponse(Equipment e) {
        return new EquipmentResponse(e.getId(), e.getAssetTag(), e.getName(), e.getManufacturer(),
                e.getModel(), e.getSerialNumber(), e.getLocation(), e.getCreatedAt());
    }

    private String clean(String value) { return value == null || value.isBlank() ? null : value.trim(); }
}
