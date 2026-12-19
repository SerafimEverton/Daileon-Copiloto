package com.example.daileoncopiloto.dto;

import com.example.daileoncopiloto.entity.WorkOrderPriority;
import com.example.daileoncopiloto.entity.WorkOrderStatus;
import java.time.LocalDateTime;
import java.util.List;
import java.time.LocalDate;

public record WorkOrderResponse(
        Long id,
        String title,
        Long equipmentId,
        String equipmentAssetTag,
        String equipmentName,
        String description,
        WorkOrderStatus status,
        WorkOrderPriority priority,
        LocalDate plannedDate,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        List<WorkOrderEventResponse> events) {
}