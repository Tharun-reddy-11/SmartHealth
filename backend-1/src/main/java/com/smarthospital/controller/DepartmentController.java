package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.DepartmentRequest;
import com.smarthospital.entity.Department;
import com.smarthospital.entity.User;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.DepartmentRepository;
import com.smarthospital.repository.HospitalRepository;
import com.smarthospital.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/departments")
@RequiredArgsConstructor
@CrossOrigin("*")

public class DepartmentController {

    private final DepartmentRepository departmentRepository;

    private final HospitalRepository hospitalRepository;

    private final UserRepository userRepository;

    @PostMapping
    public ResponseEntity<Department> addDepartment(
            @RequestBody DepartmentRequest request) {

        enforceHospitalAccess(request.getHospitalId());

        Department department = Department.builder()
                .departmentName(request.getDepartmentName())
                .hospital(hospitalRepository.findById(request.getHospitalId())
                        .orElseThrow(() -> new RuntimeException("Hospital not found")))
                .build();

        return ResponseEntity.ok(
                departmentRepository.save(department)
        );
    }

    @GetMapping
    public ResponseEntity<List<Department>> getAllDepartments() {

        return ResponseEntity.ok(departmentRepository.findAll());
    }

    @GetMapping("/hospital/{hospitalId}")
    public ResponseEntity<List<Department>> getDepartments(
            @PathVariable Long hospitalId) {

        return ResponseEntity.ok(
                departmentRepository.findByHospitalId(hospitalId)
        );
    }

    private void enforceHospitalAccess(Long hospitalId) {
        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            return;
        }

        String email = String.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        User currentUser = userRepository.findByEmail(email).orElse(null);
        if (currentUser == null) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_HOSPITAL
                && hospitalId != null
                && hospitalId.equals(currentUser.getHospitalId())) {
            return;
        }

        throw new RuntimeException("Access denied for this hospital specialty");
    }
}
