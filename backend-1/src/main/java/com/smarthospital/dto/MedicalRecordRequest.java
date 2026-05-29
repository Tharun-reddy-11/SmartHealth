package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class MedicalRecordRequest {

    private Long patientId;

    private Long doctorId;

    private Long appointmentId;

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
}