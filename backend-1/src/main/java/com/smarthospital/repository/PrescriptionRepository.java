package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.Prescription;

public interface PrescriptionRepository
        extends JpaRepository<Prescription, Long> {

    List<Prescription> findByPatientId(
            Long patientId
    );
}