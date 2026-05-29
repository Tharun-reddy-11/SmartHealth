package com.smarthospital.entity;

import java.time.LocalDate;

import jakarta.persistence.*;

import lombok.*;

import com.smarthospital.enums.*;

@Entity
@Table(name = "appointments")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate appointmentDate;

    private String slotTime;

    private Integer tokenNumber;

    private Integer queuePosition;

    private Integer estimatedWaitingMinutes;

    @Enumerated(EnumType.STRING)
    private AppointmentStatus status;

    @Enumerated(EnumType.STRING)
    private PriorityLevel priorityLevel;

    private Boolean firstVisit;

    private String symptoms;

    private String notes;

    @ManyToOne
    @JoinColumn(name = "patient_id")
    private User patient;

    @ManyToOne
    @JoinColumn(name = "doctor_id")
    private Doctor doctor;
}