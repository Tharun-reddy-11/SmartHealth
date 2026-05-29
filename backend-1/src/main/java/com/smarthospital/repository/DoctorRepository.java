package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.Doctor;
import com.smarthospital.enums.DoctorApprovalStatus;

public interface DoctorRepository
        extends JpaRepository<Doctor, Long> {

    List<Doctor> findByHospitalId(Long hospitalId);

    List<Doctor> findByHospitalIdAndApprovalStatus(Long hospitalId, DoctorApprovalStatus approvalStatus);

    List<Doctor> findByDepartmentId(Long departmentId);

    List<Doctor> findByDepartmentIdAndApprovalStatus(Long departmentId, DoctorApprovalStatus approvalStatus);

    List<Doctor> findByApprovalStatus(DoctorApprovalStatus approvalStatus);

    List<Doctor> findByDoctorNameContainingIgnoreCase(
            String keyword
    );

    List<Doctor> findByDoctorNameContainingIgnoreCaseAndApprovalStatus(
            String keyword,
            DoctorApprovalStatus approvalStatus
    );
    long count();
}
