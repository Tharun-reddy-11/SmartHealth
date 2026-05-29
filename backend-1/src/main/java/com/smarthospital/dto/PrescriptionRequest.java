package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class PrescriptionRequest {

    private String medicineName;

    private String dosage;

    private Integer durationDays;

    private String medicineTiming;

    private String foodInstruction;

    private String notes;

    private Long medicalRecordId;

    private Long patientId;
}