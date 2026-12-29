package com.example.daileoncopiloto.repository;

import com.example.daileoncopiloto.entity.WorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkOrderRepository extends JpaRepository<WorkOrder, Long> {
    List<WorkOrder> findAllByOrderByCreatedAtDesc();

    Optional<WorkOrder> findByClientRequestId(UUID clientRequestId);
}
