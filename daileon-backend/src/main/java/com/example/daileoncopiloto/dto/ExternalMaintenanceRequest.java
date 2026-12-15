package com.example.daileoncopiloto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record ExternalMaintenanceRequest(
        @Size(max = 180) String providerName,
        @NotBlank @Size(max = 2000) String serviceDescription,
        @Size(max = 2000) String partsDescription,
        LocalDate serviceDate
) {}
