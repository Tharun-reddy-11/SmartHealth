package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.PrescriptionRequest;
import com.smarthospital.entity.Prescription;
import com.smarthospital.service.PrescriptionService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/prescriptions")
@RequiredArgsConstructor
@CrossOrigin("*")

public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    @PostMapping
    public ResponseEntity<Prescription>
    addPrescription(
            @RequestBody PrescriptionRequest request) {

        return ResponseEntity.ok(
                prescriptionService
                        .addPrescription(request)
        );
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<Prescription>>
    getPatientPrescriptions(
            @PathVariable Long patientId) {

        return ResponseEntity.ok(
                prescriptionService
                        .getPatientPrescriptions(
                                patientId
                        )
        );
    }

    @PutMapping("/{id}/taken")
    public ResponseEntity<Prescription>
    markMedicineTaken(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                prescriptionService
                        .markMedicineTaken(id)
        );
    }
}