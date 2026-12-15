package com.example.daileoncopiloto.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "external_maintenance")
public class ExternalMaintenance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "work_order_id", nullable = false)
    private WorkOrder workOrder;

    @Column(length = 180)
    private String providerName;

    @Column(nullable = false, length = 2000)
    private String serviceDescription;

    @Column(length = 2000)
    private String partsDescription;

    @Column(nullable = false)
    private LocalDate serviceDate;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected ExternalMaintenance() {}

    public ExternalMaintenance(
            WorkOrder workOrder,
            String providerName,
            String serviceDescription,
            String partsDescription,
            LocalDate serviceDate
    ) {
        this.workOrder = workOrder;
        this.providerName = providerName;
        this.serviceDescription = serviceDescription;
        this.partsDescription = partsDescription;
        this.serviceDate = serviceDate;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public WorkOrder getWorkOrder() { return workOrder; }
    public String getProviderName() { return providerName; }
    public String getServiceDescription() { return serviceDescription; }
    public String getPartsDescription() { return partsDescription; }
    public LocalDate getServiceDate() { return serviceDate; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}