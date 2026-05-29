package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.Pregnancy;

public interface PregnancyRepository
        extends JpaRepository<Pregnancy, Long> {

    List<Pregnancy> findByMotherId(
            Long motherId
    );
}