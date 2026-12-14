package com.example.daileoncopiloto.dto;

import com.example.daileoncopiloto.entity.WorkOrderStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record WorkOrderStatusRequest(
        @NotNull WorkOrderStatus status,
        @Size(max = 500) String note) {}
