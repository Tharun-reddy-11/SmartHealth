package com.smarthospital.entity;

import java.time.LocalDate;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(name = "pregnancies")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Pregnancy {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate lastPeriodDate;

    private LocalDate dueDate;

    private Integer currentWeek;

    private Double weight;

    private Double waterIntake;

    private String bloodPressure;

    private String babyMovement;

    private Boolean emergencyAlert;

    private String notes;

    @ManyToOne
    @JoinColumn(name = "mother_id")
    private User mother;
}