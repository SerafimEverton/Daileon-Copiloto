package com.example.daileoncopiloto.repository;

import com.example.daileoncopiloto.entity.Equipment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EquipmentRepository extends JpaRepository<Equipment, Long> {
    boolean existsByAssetTagIgnoreCase(String assetTag);
    List<Equipment> findAllByOrderByCreatedAtDesc();
}
