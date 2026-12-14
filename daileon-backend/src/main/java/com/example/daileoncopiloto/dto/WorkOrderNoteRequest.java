package com.example.daileoncopiloto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record WorkOrderNoteRequest(
        @NotBlank @Size(max = 500) String note
) {}
