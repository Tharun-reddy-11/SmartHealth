package com.smarthospital.service;

import java.util.List;

import com.smarthospital.dto.AppointmentRequest;
import com.smarthospital.entity.Appointment;

public interface AppointmentService {

    Appointment bookAppointment(
            AppointmentRequest request
    );

    List<Appointment> getPatientAppointments(
            Long patientId
    );

    List<Appointment> getDoctorAppointments(
            Long doctorId,
            String date
    );

    List<Appointment> getHospitalAppointments(
            Long hospitalId
    );

    List<Appointment> getAllAppointments();

    Appointment updateAppointmentStatus(
            Long appointmentId,
            String status
    );
}
