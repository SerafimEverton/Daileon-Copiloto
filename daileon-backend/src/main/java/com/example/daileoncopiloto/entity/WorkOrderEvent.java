package com.example.daileoncopiloto.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "work_order_event")
public class WorkOrderEvent {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "client_request_id", unique = true, updatable = false)
    private UUID clientRequestId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "work_order_id", nullable = false)
    private WorkOrder workOrder;

    @Enumerated(EnumType.STRING)
    @Column(name = "from_status", length = 24)
    private WorkOrderStatus fromStatus;

    @Enumerated(EnumType.STRING)
    @Column(name = "to_status", nullable = false, length = 24)
    private WorkOrderStatus toStatus;

    @Column(length = 500)
    private String note;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected WorkOrderEvent() {
    }

    public WorkOrderEvent(WorkOrderStatus fromStatus, WorkOrderStatus toStatus, String note) {
        this(fromStatus, toStatus, note, null);
    }

    public WorkOrderEvent(
            WorkOrderStatus fromStatus,
            WorkOrderStatus toStatus,
            String note,
            UUID clientRequestId) {
        this.fromStatus = fromStatus;
        this.toStatus = toStatus;
        this.note = note;
        this.clientRequestId = clientRequestId;
    }

    void setWorkOrder(WorkOrder workOrder) {
        this.workOrder = workOrder;
    }

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public WorkOrderStatus getFromStatus() {
        return fromStatus;
    }

    public WorkOrderStatus getToStatus() {
        return toStatus;
    }

    public String getNote() {
        return note;
    }

    public WorkOrder getWorkOrder() {
        return workOrder;
    }

    public UUID getClientRequestId() {
        return clientRequestId;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
