package com.example.daileoncopiloto.dto;

import com.example.daileoncopiloto.entity.WorkOrderPriority;

public record WorkOrderSuggestionResponse(
        String suggestedDescription,
        WorkOrderPriority suggestedPriority,
        String reason) {
}