package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.MedicalRecord;

public interface MedicalRecordRepository
        extends JpaRepository<MedicalRecord, Long> {

    List<MedicalRecord> findByPatientIdOrderByVisitDateDesc(
            Long patientId
    );
}