package com.smarthospital.service;

import java.util.List;

import com.smarthospital.dto.MedicalRecordRequest;
import com.smarthospital.entity.MedicalRecord;

public interface MedicalRecordService {

    MedicalRecord createMedicalRecord(
            MedicalRecordRequest request
    );

    List<MedicalRecord> getPatientMedicalHistory(
            Long patientId
    );
}