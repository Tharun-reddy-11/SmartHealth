package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class DashboardAnalyticsResponse {

    private Long totalPatients;

    private Long totalDoctors;

    private Long totalAppointments;

    private Long todayAppointments;

    private Long emergencyAppointments;

    private String crowdLevel;
}