package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class PregnancyRequest {

    private String lastPeriodDate;

    private Double weight;

    private Double waterIntake;

    private String bloodPressure;

    private String babyMovement;

    private String notes;

    private Long motherId;
}