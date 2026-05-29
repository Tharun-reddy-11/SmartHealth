package com.smarthospital.service.impl;

import java.util.List;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.smarthospital.dto.DoctorRequest;
import com.smarthospital.dto.DoctorReviewRequest;
import com.smarthospital.entity.Department;
import com.smarthospital.entity.Doctor;
import com.smarthospital.entity.Hospital;
import com.smarthospital.entity.User;
import com.smarthospital.enums.DoctorApprovalStatus;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.DepartmentRepository;
import com.smarthospital.repository.DoctorRepository;
import com.smarthospital.repository.HospitalRepository;
import com.smarthospital.repository.UserRepository;
import com.smarthospital.service.DoctorService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class DoctorServiceImpl implements DoctorService {

    private final DoctorRepository doctorRepository;

    private final HospitalRepository hospitalRepository;

    private final DepartmentRepository departmentRepository;

    private final UserRepository userRepository;

    @Override
    public Doctor addDoctor(DoctorRequest request) {

        enforceHospitalManagerAccess(request.getHospitalId());

        Hospital hospital = hospitalRepository.findById(
                request.getHospitalId()
        ).orElseThrow(() ->
                new RuntimeException("Hospital not found"));

        Department department = request.getDepartmentId() == null
                ? null
                : departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new RuntimeException("Department not found"));

        Doctor doctor = Doctor.builder()
                .doctorName(request.getDoctorName())
                .specialization(request.getSpecialization())
                .qualification(request.getQualification())
                .experience(request.getExperience())
                .consultationFee(request.getConsultationFee())
                .availableDays(request.getAvailableDays())
                .availableTime(request.getAvailableTime())
                .imageUrl(request.getImageUrl())
                .certificateUrl(request.getCertificateUrl())
                .certificateDetails(request.getCertificateDetails())
                .approvalStatus(DoctorApprovalStatus.PENDING)
                .hospital(hospital)
                .department(department)
                .build();

        return doctorRepository.save(doctor);
    }

    @Override
    public List<Doctor> getDoctorsByHospital(Long hospitalId) {

        return doctorRepository.findByHospitalIdAndApprovalStatus(hospitalId, DoctorApprovalStatus.APPROVED);
    }

    @Override
    public List<Doctor> getManageableDoctorsByHospital(Long hospitalId) {

        enforceHospitalManagerAccess(hospitalId);

        return doctorRepository.findByHospitalId(hospitalId);
    }

    @Override
    public List<Doctor> getDoctorsByDepartment(Long departmentId) {

        return doctorRepository.findByDepartmentIdAndApprovalStatus(departmentId, DoctorApprovalStatus.APPROVED);
    }

    @Override
    public List<Doctor> searchDoctors(String keyword) {

        return doctorRepository
                .findByDoctorNameContainingIgnoreCaseAndApprovalStatus(keyword, DoctorApprovalStatus.APPROVED);
    }

    @Override
    public List<Doctor> getDoctorsForReview() {

        enforceAdminAccess();

        return doctorRepository.findAll();
    }

    @Override
    public Doctor reviewDoctor(Long id, DoctorReviewRequest request) {

        enforceAdminAccess();

        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor not found"));

        DoctorApprovalStatus status = DoctorApprovalStatus.valueOf(request.getStatus().toUpperCase());
        doctor.setApprovalStatus(status);
        doctor.setReviewNotes(request.getReviewNotes());

        return doctorRepository.save(doctor);
    }

    @Override
    public Doctor getDoctorById(Long id) {

        Doctor doctor = doctorRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Doctor not found"));

        if (doctor.getApprovalStatus() != DoctorApprovalStatus.APPROVED) {
            User currentUser = getCurrentUser();
            Long hospitalId = doctor.getHospital() == null ? null : doctor.getHospital().getId();

            boolean canManageDoctor = currentUser != null
                    && (currentUser.getRole() == Role.ROLE_ADMIN
                    || currentUser.getRole() == Role.ROLE_SUPER_ADMIN
                    || (currentUser.getRole() == Role.ROLE_HOSPITAL
                    && hospitalId != null
                    && hospitalId.equals(currentUser.getHospitalId())));

            if (!canManageDoctor) {
                throw new RuntimeException("Doctor is not approved for public booking yet");
            }
        }

        return doctor;
    }

    private void enforceHospitalManagerAccess(Long requestedHospitalId) {
        User currentUser = getCurrentUser();

        if (currentUser == null) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_ADMIN || currentUser.getRole() == Role.ROLE_SUPER_ADMIN) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_HOSPITAL
                && requestedHospitalId != null
                && requestedHospitalId.equals(currentUser.getHospitalId())) {
            return;
        }

        throw new RuntimeException("Access denied for this hospital doctor");
    }

    private void enforceAdminAccess() {
        User currentUser = getCurrentUser();

        if (currentUser == null) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_ADMIN || currentUser.getRole() == Role.ROLE_SUPER_ADMIN) {
            return;
        }

        throw new RuntimeException("Access denied for doctor approval");
    }

    private User getCurrentUser() {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            return null;
        }

        String email = String.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        return userRepository.findByEmail(email).orElse(null);
    }
}
