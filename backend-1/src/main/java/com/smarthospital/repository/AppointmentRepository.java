package com.smarthospital.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.Appointment;

public interface AppointmentRepository
        extends JpaRepository<Appointment, Long> {

    List<Appointment> findByDoctorIdAndAppointmentDateOrderByTokenNumberAsc(
            Long doctorId,
            LocalDate appointmentDate
    );

    List<Appointment> findByPatientId(Long patientId);

    List<Appointment> findByDoctor_Hospital_IdOrderByAppointmentDateAscTokenNumberAsc(
            Long hospitalId
    );

    Long countByPriorityLevel(
            com.smarthospital.enums.PriorityLevel priorityLevel
    );

    Long countByAppointmentDate(
            java.time.LocalDate appointmentDate
    );
}
