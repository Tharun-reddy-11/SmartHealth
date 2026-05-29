package com.smarthospital.service.impl;

import java.time.LocalDate;

import org.springframework.stereotype.Service;

import com.smarthospital.dto.DashboardAnalyticsResponse;
import com.smarthospital.enums.*;
import com.smarthospital.repository.*;
import com.smarthospital.service.AnalyticsService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class AnalyticsServiceImpl
        implements AnalyticsService {

    private final UserRepository userRepository;

    private final DoctorRepository doctorRepository;

    private final AppointmentRepository appointmentRepository;

    @Override
    public DashboardAnalyticsResponse
    getDashboardAnalytics() {

        Long totalPatients =
                userRepository.countByRole(Role.ROLE_USER);

        Long totalDoctors =
                doctorRepository.count();

        Long totalAppointments =
                appointmentRepository.count();

        Long todayAppointments =
                appointmentRepository.countByAppointmentDate(
                        LocalDate.now()
                );

        Long emergencyAppointments =
                appointmentRepository
                        .countByPriorityLevel(
                                PriorityLevel.HIGH
                        );

        String crowdLevel = "LOW";

        if (todayAppointments > 20) {

            crowdLevel = "MEDIUM";
        }

        if (todayAppointments > 50) {

            crowdLevel = "HIGH";
        }

        return DashboardAnalyticsResponse
                .builder()
                .totalPatients(totalPatients)
                .totalDoctors(totalDoctors)
                .totalAppointments(totalAppointments)
                .todayAppointments(todayAppointments)
                .emergencyAppointments(
                        emergencyAppointments
                )
                .crowdLevel(crowdLevel)
                .build();
    }
}
