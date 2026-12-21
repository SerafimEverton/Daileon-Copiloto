package com.example.daileoncopiloto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record WorkOrderSuggestionRequest(
        @NotBlank @Size(max = 2000) String description) {
}