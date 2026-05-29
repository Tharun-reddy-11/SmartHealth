package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.MedicalRecordRequest;
import com.smarthospital.entity.MedicalRecord;
import com.smarthospital.service.MedicalRecordService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/medical-records")
@RequiredArgsConstructor
@CrossOrigin("*")

public class MedicalRecordController {

    private final MedicalRecordService medicalRecordService;

    @PostMapping
    public ResponseEntity<MedicalRecord>
    createMedicalRecord(
            @RequestBody MedicalRecordRequest request) {

        return ResponseEntity.ok(
                medicalRecordService
                        .createMedicalRecord(request)
        );
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<MedicalRecord>>
    getPatientMedicalHistory(
            @PathVariable Long patientId) {

        return ResponseEntity.ok(
                medicalRecordService
                        .getPatientMedicalHistory(patientId)
        );
    }
}