package com.smarthospital.entity;

import java.time.LocalDate;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(name = "medical_records")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class MedicalRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate visitDate;

    private String symptoms;

    private String diagnosis;

    private String prescribedMedicines;

    private String allergies;

    private String chronicDiseases;

    private String bloodGroup;

    private Double height;

    private Double weight;

    private String bp;

    private String sugarLevel;

    private String notes;

    private String reportUrl;

    @ManyToOne
    @JoinColumn(name = "patient_id")
    private User patient;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;

    @ManyToOne
    @JoinColumn(name = "appointment_id")
    private Appointment appointment;
}