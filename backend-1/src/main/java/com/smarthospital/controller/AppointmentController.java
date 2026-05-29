package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.AppointmentRequest;
import com.smarthospital.entity.Appointment;
import com.smarthospital.service.AppointmentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
@CrossOrigin("*")

public class AppointmentController {

    private final AppointmentService appointmentService;

    @PostMapping
    public ResponseEntity<Appointment> bookAppointment(
            @RequestBody AppointmentRequest request) {

        return ResponseEntity.ok(
                appointmentService.bookAppointment(request)
        );
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Appointment>>
    getPatientAppointments(
            @PathVariable Long patientId) {

        return ResponseEntity.ok(
                appointmentService
                        .getPatientAppointments(patientId)
        );
    }

    @GetMapping
    public ResponseEntity<List<Appointment>> getAllAppointments() {

        return ResponseEntity.ok(
                appointmentService.getAllAppointments()
        );
    }

    @GetMapping("/doctor/{doctorId}")
    public ResponseEntity<List<Appointment>>
    getDoctorAppointments(
            @PathVariable Long doctorId,
            @RequestParam String date) {

        return ResponseEntity.ok(
                appointmentService
                        .getDoctorAppointments(
                                doctorId,
                                date
                        )
        );
    }

    @GetMapping("/hospital/{hospitalId}")
    public ResponseEntity<List<Appointment>>
    getHospitalAppointments(
            @PathVariable Long hospitalId) {

        return ResponseEntity.ok(
                appointmentService
                        .getHospitalAppointments(hospitalId)
        );
    }

    @PatchMapping("/{appointmentId}/status")
    public ResponseEntity<Appointment> updateAppointmentStatus(
            @PathVariable Long appointmentId,
            @RequestParam String status) {

        return ResponseEntity.ok(
                appointmentService.updateAppointmentStatus(
                        appointmentId,
                        status
                )
        );
    }
}
