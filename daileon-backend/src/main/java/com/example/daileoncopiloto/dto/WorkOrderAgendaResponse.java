package com.example.daileoncopiloto.dto;

import java.util.List;

public record WorkOrderAgendaResponse(
        List<WorkOrderResponse> overdue,
        List<WorkOrderResponse> today,
        List<WorkOrderResponse> upcoming) {
}