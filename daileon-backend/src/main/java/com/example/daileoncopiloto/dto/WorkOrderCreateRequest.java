package com.example.daileoncopiloto.dto;

import com.example.daileoncopiloto.entity.WorkOrderPriority;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public record WorkOrderCreateRequest(
                @NotNull Long equipmentId,
                @Size(max = 150) String title,
                @NotBlank @Size(max = 2000) String description,
                WorkOrderPriority priority,
                LocalDate plannedDate) {

        public WorkOrderCreateRequest(
                        Long equipmentId,
                        String title,
                        String description,
                        WorkOrderPriority priority) {
                this(equipmentId, title, description, priority, null);
        }
}
