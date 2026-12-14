package com.example.daileoncopiloto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record EquipmentCreateRequest(
        @NotBlank @Size(max = 80) String assetTag,
        @NotBlank @Size(max = 150) String name,
        @Size(max = 120) String manufacturer,
        @Size(max = 120) String model,
        @Size(max = 120) String serialNumber,
        @Size(max = 180) String location) {}
