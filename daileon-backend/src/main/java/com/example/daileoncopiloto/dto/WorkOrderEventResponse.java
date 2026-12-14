package com.example.daileoncopiloto.dto;

import com.example.daileoncopiloto.entity.WorkOrderStatus;
import java.time.LocalDateTime;

public record WorkOrderEventResponse(
        Long id,
        WorkOrderStatus fromStatus,
        WorkOrderStatus toStatus,
        String note,
        LocalDateTime createdAt) {}
