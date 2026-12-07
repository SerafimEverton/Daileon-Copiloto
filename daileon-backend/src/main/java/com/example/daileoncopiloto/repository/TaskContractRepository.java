package com.example.daileoncopiloto.repository;

import com.example.daileoncopiloto.entity.TaskContract;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TaskContractRepository extends JpaRepository<TaskContract, Long> {
    List<TaskContract> findAllByOrderByCreatedAtDesc();
}