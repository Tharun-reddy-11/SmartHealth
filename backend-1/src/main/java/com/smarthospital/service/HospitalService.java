package com.smarthospital.service;

import java.util.List;

import org.springframework.data.domain.Page;

import com.smarthospital.dto.HospitalRequest;
import com.smarthospital.entity.Hospital;

public interface HospitalService {

    Hospital addHospital(HospitalRequest request);

    List<Hospital> getAllHospitals();

    List<Hospital> searchHospitals(String keyword);

    List<Hospital> getNearbyHospitals(Double latitude, Double longitude, Double radiusKm);

    Page<Hospital> getAllHospitalsPaged(int page, int size);

    Page<Hospital> searchHospitalsPaged(String keyword, int page, int size);

    Hospital updateHospital(Long id, HospitalRequest request);

    Hospital getHospitalById(Long id);
}
