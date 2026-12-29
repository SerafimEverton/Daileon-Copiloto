package com.example.daileoncopiloto.entity;

import java.time.LocalDate;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "work_order")
public class WorkOrder {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "client_request_id", unique = true, updatable = false)
    private UUID clientRequestId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "equipment_id", nullable = false)
    private Equipment equipment;

    @Column(length = 150)
    private String title;

    @Column(nullable = false, length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private WorkOrderStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    private WorkOrderPriority priority;

    @Column(name = "planned_date")
    private LocalDate plannedDate;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "workOrder", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt ASC, id ASC")
    private List<WorkOrderEvent> events = new ArrayList<>();

    protected WorkOrder() {
    }

    public WorkOrder(Equipment equipment, String title, String description, WorkOrderPriority priority) {
        this.equipment = equipment;
        this.title = title;
        this.description = description;
        this.priority = priority;
        this.status = WorkOrderStatus.OPEN;
    }

    public WorkOrder(
            Equipment equipment,
            String title,
            String description,
            WorkOrderPriority priority,
            LocalDate plannedDate) {
        this(equipment, title, description, priority);
        this.plannedDate = plannedDate;
    }

    public WorkOrder(
            Equipment equipment,
            String title,
            String description,
            WorkOrderPriority priority,
            LocalDate plannedDate,
            UUID clientRequestId) {
        this(equipment, title, description, priority, plannedDate);
        this.clientRequestId = clientRequestId;
    }

    public void addEvent(WorkOrderEvent event) {
        events.add(event);
        event.setWorkOrder(this);
    }

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public Equipment getEquipment() {
        return equipment;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public WorkOrderStatus getStatus() {
        return status;
    }

    public void setStatus(WorkOrderStatus status) {
        this.status = status;
        this.updatedAt = LocalDateTime.now();
    }

    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }

    public UUID getClientRequestId() {
        return clientRequestId;
    }

    public WorkOrderPriority getPriority() {
        return priority;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public List<WorkOrderEvent> getEvents() {
        return events;
    }

    public LocalDate getPlannedDate() {
        return plannedDate;
    }
}
