package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.CareRequest;

public interface CareRequestRepository
        extends JpaRepository<CareRequest, Long> {

    List<CareRequest> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    List<CareRequest> findByHospitalIdOrderByCreatedAtDesc(Long hospitalId);

    Page<CareRequest> findByPatientIdOrderByCreatedAtDesc(Long patientId, Pageable pageable);

    Page<CareRequest> findByHospitalIdOrderByCreatedAtDesc(Long hospitalId, Pageable pageable);
}
