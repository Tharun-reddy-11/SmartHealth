package com.smarthospital.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.smarthospital.dto.PrescriptionRequest;
import com.smarthospital.entity.*;
import com.smarthospital.enums.*;
import com.smarthospital.repository.*;
import com.smarthospital.service.PrescriptionService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class PrescriptionServiceImpl
        implements PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;

    private final MedicalRecordRepository medicalRecordRepository;

    private final UserRepository userRepository;

    @Override
    public Prescription addPrescription(
            PrescriptionRequest request
    ) {

        MedicalRecord medicalRecord =
                medicalRecordRepository.findById(
                        request.getMedicalRecordId()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Medical Record not found"
                        ));

        User patient = userRepository.findById(
                request.getPatientId()
        ).orElseThrow(() ->
                new RuntimeException(
                        "Patient not found"
                ));

        Prescription prescription =
                Prescription.builder()
                        .medicineName(
                                request.getMedicineName()
                        )
                        .dosage(request.getDosage())
                        .durationDays(
                                request.getDurationDays()
                        )
                        .medicineTiming(
                                MedicineTiming.valueOf(
                                        request.getMedicineTiming()
                                )
                        )
                        .foodInstruction(
                                FoodInstruction.valueOf(
                                        request.getFoodInstruction()
                                )
                        )
                        .takenToday(false)
                        .notes(request.getNotes())
                        .medicalRecord(medicalRecord)
                        .patient(patient)
                        .build();

        return prescriptionRepository.save(
                prescription
        );
    }

    @Override
    public List<Prescription>
    getPatientPrescriptions(Long patientId) {

        return prescriptionRepository
                .findByPatientId(patientId);
    }

    @Override
    public Prescription markMedicineTaken(
            Long prescriptionId
    ) {

        Prescription prescription =
                prescriptionRepository.findById(
                        prescriptionId
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Prescription not found"
                        ));

        prescription.setTakenToday(true);

        return prescriptionRepository.save(
                prescription
        );
    }
}