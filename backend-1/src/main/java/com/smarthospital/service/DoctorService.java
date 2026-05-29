package com.smarthospital.service;

import java.util.List;

import com.smarthospital.dto.DoctorRequest;
import com.smarthospital.dto.DoctorReviewRequest;
import com.smarthospital.entity.Doctor;

public interface DoctorService {

    Doctor addDoctor(DoctorRequest request);

    List<Doctor> getDoctorsByHospital(Long hospitalId);

    List<Doctor> getManageableDoctorsByHospital(Long hospitalId);

    List<Doctor> getDoctorsByDepartment(Long departmentId);

    List<Doctor> searchDoctors(String keyword);

    List<Doctor> getDoctorsForReview();

    Doctor reviewDoctor(Long id, DoctorReviewRequest request);

    Doctor getDoctorById(Long id);
}
