package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.DoctorRequest;
import com.smarthospital.dto.DoctorReviewRequest;
import com.smarthospital.entity.Doctor;
import com.smarthospital.service.DoctorService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/doctors")
@RequiredArgsConstructor
@CrossOrigin("*")

public class DoctorController {

    private final DoctorService doctorService;

    @PostMapping
    public ResponseEntity<Doctor> addDoctor(
            @RequestBody DoctorRequest request) {

        return ResponseEntity.ok(
                doctorService.addDoctor(request)
        );
    }

    @GetMapping("/hospital/{hospitalId}")
    public ResponseEntity<List<Doctor>> getDoctorsByHospital(
            @PathVariable Long hospitalId) {

        return ResponseEntity.ok(
                doctorService.getDoctorsByHospital(hospitalId)
        );
    }

    @GetMapping("/hospital/{hospitalId}/manage")
    public ResponseEntity<List<Doctor>> getManageableDoctorsByHospital(
            @PathVariable Long hospitalId) {

        return ResponseEntity.ok(
                doctorService.getManageableDoctorsByHospital(hospitalId)
        );
    }

    @GetMapping("/department/{departmentId}")
    public ResponseEntity<List<Doctor>> getDoctorsByDepartment(
            @PathVariable Long departmentId) {

        return ResponseEntity.ok(
                doctorService.getDoctorsByDepartment(departmentId)
        );
    }

    @GetMapping("/search")
    public ResponseEntity<List<Doctor>> searchDoctors(
            @RequestParam String keyword) {

        return ResponseEntity.ok(
                doctorService.searchDoctors(keyword)
        );
    }

    @GetMapping("/review-queue")
    public ResponseEntity<List<Doctor>> getDoctorsForReview() {

        return ResponseEntity.ok(
                doctorService.getDoctorsForReview()
        );
    }

    @PatchMapping("/{id}/review")
    public ResponseEntity<Doctor> reviewDoctor(
            @PathVariable Long id,
            @RequestBody DoctorReviewRequest request) {

        return ResponseEntity.ok(
                doctorService.reviewDoctor(id, request)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Doctor> getDoctorById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                doctorService.getDoctorById(id)
        );
    }
}
