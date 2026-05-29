package com.smarthospital.controller;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.HospitalRequest;
import com.smarthospital.entity.Hospital;
import com.smarthospital.service.HospitalService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/hospitals")
@RequiredArgsConstructor
@CrossOrigin("*")

public class HospitalController {

    private final HospitalService hospitalService;

    @PostMapping
    public ResponseEntity<Hospital> addHospital(
            @Valid @RequestBody HospitalRequest request) {

        return ResponseEntity.ok(
                hospitalService.addHospital(request)
        );
    }

    @GetMapping
    public ResponseEntity<List<Hospital>> getAllHospitals() {

        return ResponseEntity.ok(
                hospitalService.getAllHospitals()
        );
    }

    @GetMapping("/paged")
    public ResponseEntity<Page<Hospital>> getAllHospitalsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(hospitalService.getAllHospitalsPaged(page, size));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Hospital>> searchHospitals(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false, defaultValue = "") String city,
            @RequestParam(required = false, defaultValue = "") String specialist) {

        return ResponseEntity.ok(
                hospitalService.searchHospitals(
                        keyword + "|" + city + "|" + specialist
                )
        );
    }

    @GetMapping("/search/paged")
    public ResponseEntity<Page<Hospital>> searchHospitalsPaged(
            @RequestParam(required = false, defaultValue = "") String keyword,
            @RequestParam(required = false, defaultValue = "") String city,
            @RequestParam(required = false, defaultValue = "") String specialist,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        return ResponseEntity.ok(hospitalService.searchHospitalsPaged(keyword + "|" + city + "|" + specialist, page, size));
    }

    @GetMapping("/nearby")
    public ResponseEntity<List<Hospital>> nearbyHospitals(
            @RequestParam Double latitude,
            @RequestParam Double longitude,
            @RequestParam(required = false, defaultValue = "15") Double radiusKm) {

        return ResponseEntity.ok(
                hospitalService.getNearbyHospitals(latitude, longitude, radiusKm)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Hospital> getHospitalById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                hospitalService.getHospitalById(id)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Hospital> updateHospital(
            @PathVariable Long id,
            @Valid @RequestBody HospitalRequest request) {

        return ResponseEntity.ok(
                hospitalService.updateHospital(id, request)
        );
    }
}
