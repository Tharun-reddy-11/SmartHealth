package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class QueueUpdateResponse {

    private Long appointmentId;

    private Integer tokenNumber;

    private Integer queuePosition;

    private Integer patientsBeforeYou;

    private String message;
}