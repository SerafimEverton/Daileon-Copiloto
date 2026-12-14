package com.example.daileoncopiloto.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "equipment", uniqueConstraints = @UniqueConstraint(name = "uk_equipment_asset_tag", columnNames = "asset_tag"))
public class Equipment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "asset_tag", nullable = false, length = 80)
    private String assetTag;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(length = 120)
    private String manufacturer;

    @Column(length = 120)
    private String model;

    @Column(name = "serial_number", length = 120)
    private String serialNumber;

    @Column(length = 180)
    private String location;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Equipment() {}

    public Equipment(String assetTag, String name, String manufacturer, String model, String serialNumber, String location) {
        this.assetTag = assetTag;
        this.name = name;
        this.manufacturer = manufacturer;
        this.model = model;
        this.serialNumber = serialNumber;
        this.location = location;
    }

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }

    public Long getId() { return id; }
    public String getAssetTag() { return assetTag; }
    public String getName() { return name; }
    public String getManufacturer() { return manufacturer; }
    public String getModel() { return model; }
    public String getSerialNumber() { return serialNumber; }
    public String getLocation() { return location; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
