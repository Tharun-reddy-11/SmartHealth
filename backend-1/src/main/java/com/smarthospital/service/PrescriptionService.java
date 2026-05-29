package com.smarthospital.service;

import java.util.List;

import com.smarthospital.dto.PrescriptionRequest;
import com.smarthospital.entity.Prescription;

public interface PrescriptionService {

    Prescription addPrescription(
            PrescriptionRequest request
    );

    List<Prescription> getPatientPrescriptions(
            Long patientId
    );

    Prescription markMedicineTaken(
            Long prescriptionId
    );
}