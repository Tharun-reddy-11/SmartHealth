package com.smarthospital.service.impl;

import java.time.LocalDate;
import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.smarthospital.dto.AppointmentRequest;
import com.smarthospital.entity.*;
import com.smarthospital.enums.*;
import com.smarthospital.repository.*;
import com.smarthospital.service.AppointmentService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class AppointmentServiceImpl
        implements AppointmentService {

    private final AppointmentRepository appointmentRepository;

    private final UserRepository userRepository;

    private final DoctorRepository doctorRepository;

    @Override
    public Appointment bookAppointment(
            AppointmentRequest request
    ) {

        User patient = userRepository.findById(
                request.getPatientId()
        ).orElseThrow(() ->
                new RuntimeException("Patient not found"));

        Doctor doctor = doctorRepository.findById(
                request.getDoctorId()
        ).orElseThrow(() ->
                new RuntimeException("Doctor not found"));

        if (doctor.getApprovalStatus() != DoctorApprovalStatus.APPROVED) {
            throw new RuntimeException("Doctor is not approved for OP bookings yet");
        }

        LocalDate appointmentDate =
                LocalDate.parse(request.getAppointmentDate());

        List<Appointment> existingAppointments =
                appointmentRepository
                        .findByDoctorIdAndAppointmentDateOrderByTokenNumberAsc(
                                doctor.getId(),
                                appointmentDate
                        );

        String requestedPriority = request.getPriorityLevel() == null
                ? "NORMAL"
                : request.getPriorityLevel().toUpperCase();

        PriorityLevel priorityLevel = PriorityLevel.valueOf(requestedPriority);

        int tokenNumber = existingAppointments.size() + 1;

        int queuePosition = tokenNumber;

        int estimatedWaiting =
                queuePosition * 15;

        if (priorityLevel == PriorityLevel.HIGH) {

            tokenNumber = 1;

            queuePosition = 1;

            estimatedWaiting = 5;
        } else if (priorityLevel == PriorityLevel.MEDIUM) {

            queuePosition = Math.max(1, tokenNumber / 2);

            estimatedWaiting = queuePosition * 10;
        }

        Appointment appointment =
                Appointment.builder()
                        .appointmentDate(appointmentDate)
                        .slotTime(request.getSlotTime())
                        .tokenNumber(tokenNumber)
                        .queuePosition(queuePosition)
                        .estimatedWaitingMinutes(estimatedWaiting)
                        .status(AppointmentStatus.PENDING)
                        .priorityLevel(priorityLevel)
                        .firstVisit(request.getFirstVisit())
                        .symptoms(request.getSymptoms())
                        .notes(request.getNotes())
                        .patient(patient)
                        .doctor(doctor)
                        .build();

        return appointmentRepository.save(appointment);
    }

    @Override
    public List<Appointment> getPatientAppointments(
            Long patientId
    ) {

        return appointmentRepository
                .findByPatientId(patientId);
    }

    @Override
    public List<Appointment> getDoctorAppointments(
            Long doctorId,
            String date
    ) {

        return appointmentRepository
                .findByDoctorIdAndAppointmentDateOrderByTokenNumberAsc(
                        doctorId,
                        LocalDate.parse(date)
                );
    }

    @Override
    public List<Appointment> getHospitalAppointments(
            Long hospitalId
    ) {

        enforceHospitalManagerAccess(hospitalId);

        return appointmentRepository
                .findByDoctor_Hospital_IdOrderByAppointmentDateAscTokenNumberAsc(
                        hospitalId
                );
    }

    @Override
    public List<Appointment> getAllAppointments() {

        return appointmentRepository.findAll();
    }

    @Override
    public Appointment updateAppointmentStatus(
            Long appointmentId,
            String status
    ) {

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new RuntimeException("Appointment not found"));

        Long hospitalId = appointment.getDoctor() != null
                && appointment.getDoctor().getHospital() != null
                ? appointment.getDoctor().getHospital().getId()
                : null;
        enforceHospitalManagerAccess(hospitalId);

        appointment.setStatus(AppointmentStatus.valueOf(status.toUpperCase()));

        return appointmentRepository.save(appointment);
    }

    private void enforceHospitalManagerAccess(Long requestedHospitalId) {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            return;
        }

        String email = String.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        User currentUser = userRepository.findByEmail(email).orElse(null);
        if (currentUser == null) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_ADMIN || currentUser.getRole() == Role.ROLE_SUPER_ADMIN) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_HOSPITAL
                && requestedHospitalId != null
                && requestedHospitalId.equals(currentUser.getHospitalId())) {
            return;
        }

        throw new RuntimeException("Access denied for this hospital appointment");
    }
}
