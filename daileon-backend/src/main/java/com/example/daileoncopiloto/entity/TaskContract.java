package com.example.daileoncopiloto.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "task_contract")
public class TaskContract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 1000, nullable = false)
    private String userRequest;

    @Column(length = 1000, nullable = false)
    private String agreedScope;

    @Column(nullable = false)
    private int maxCorrections = 2;

    @Column(nullable = false)
    private int currentCorrections = 0;

    @Column(nullable = false)
    private String status;

    @Column(length = 2000)
    private String agentResult;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUserRequest() { return userRequest; }
    public void setUserRequest(String userRequest) { this.userRequest = userRequest; }

    public String getAgreedScope() { return agreedScope; }
    public void setAgreedScope(String agreedScope) { this.agreedScope = agreedScope; }

    public int getMaxCorrections() { return maxCorrections; }
    public void setMaxCorrections(int maxCorrections) { this.maxCorrections = maxCorrections; }

    public int getCurrentCorrections() { return currentCorrections; }
    public void setCurrentCorrections(int currentCorrections) { this.currentCorrections = currentCorrections; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAgentResult() { return agentResult; }
    public void setAgentResult(String agentResult) { this.agentResult = agentResult; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}