package com.example.daileoncopiloto.dto;

import java.time.LocalDateTime;

public record EquipmentResponse(
        Long id,
        String assetTag,
        String name,
        String manufacturer,
        String model,
        String serialNumber,
        String location,
        LocalDateTime createdAt) {}
