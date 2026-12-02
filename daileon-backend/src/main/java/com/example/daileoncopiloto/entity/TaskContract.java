package com.example.daileoncopiloto.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TaskContract {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String taskTitle;

    @Column(length = 4000)
    private String inputData;

    @Column(length = 4000)
    private String scopeAllowed;

    @Column(length = 4000)
    private String scopeForbidden;

    private String expectedOutputFormat;

    private Integer maxRetries = 2;

    private Integer currentAttempt = 0;

    private String status; // PENDING, PROCESSING, APPROVAL_REQUIRED, DONE, FAILED

    @Column(length = 4000)
    private String result;

    @Column(length = 4000)
    private String sourceReferences;
}