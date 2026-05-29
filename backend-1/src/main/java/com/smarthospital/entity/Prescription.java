package com.smarthospital.entity;

import jakarta.persistence.*;

import lombok.*;

import com.smarthospital.enums.*;

@Entity
@Table(name = "prescriptions")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Prescription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String medicineName;

    private String dosage;
    private Integer durationDays;

    @Enumerated(EnumType.STRING)
    private MedicineTiming medicineTiming;

    @Enumerated(EnumType.STRING)
    private FoodInstruction foodInstruction;

    private Boolean takenToday;
    
    private String notes;

    @ManyToOne
    @JoinColumn(name = "medical_record_id")
    private MedicalRecord medicalRecord;
  
    @ManyToOne
    @JoinColumn(name = "patient_id")
    private User patient;
}