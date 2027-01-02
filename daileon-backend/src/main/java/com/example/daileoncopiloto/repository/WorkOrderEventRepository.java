package com.example.daileoncopiloto.repository;

import com.example.daileoncopiloto.entity.WorkOrderEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface WorkOrderEventRepository extends JpaRepository<WorkOrderEvent, Long> {
    Optional<WorkOrderEvent> findByClientRequestId(UUID clientRequestId);
}