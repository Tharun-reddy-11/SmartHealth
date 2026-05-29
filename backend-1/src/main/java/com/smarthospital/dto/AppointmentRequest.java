package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class AppointmentRequest {

    private Long patientId;

    private Long doctorId;

    private String appointmentDate;

    private String slotTime;

    private Boolean firstVisit;

    private String symptoms;

    private String notes;

    private String priorityLevel;
}