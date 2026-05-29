package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.PregnancyVaccination;

public interface PregnancyVaccinationRepository
        extends JpaRepository<
        PregnancyVaccination,
        Long> {

    List<PregnancyVaccination>
    findByPregnancyId(Long pregnancyId);
}