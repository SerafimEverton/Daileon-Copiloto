package com.example.daileoncopiloto.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ExternalMaintenanceResponse(
        Long id,
        Long workOrderId,
        String providerName,
        String serviceDescription,
        String partsDescription,
        LocalDate serviceDate,
        LocalDateTime createdAt
) {}