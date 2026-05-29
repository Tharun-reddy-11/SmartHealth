package com.smarthospital.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.PartnerApplication;

public interface PartnerApplicationRepository
        extends JpaRepository<PartnerApplication, Long> {
}
