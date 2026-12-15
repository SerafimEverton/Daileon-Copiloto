package com.example.daileoncopiloto.repository;

import com.example.daileoncopiloto.entity.ExternalMaintenance;
import com.example.daileoncopiloto.entity.WorkOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ExternalMaintenanceRepository
        extends JpaRepository<ExternalMaintenance, Long> {

    List<ExternalMaintenance>
    findAllByWorkOrderOrderByServiceDateDescCreatedAtDesc(WorkOrder workOrder);
}