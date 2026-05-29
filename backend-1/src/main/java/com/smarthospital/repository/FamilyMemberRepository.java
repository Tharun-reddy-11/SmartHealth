package com.smarthospital.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smarthospital.entity.FamilyMember;

public interface FamilyMemberRepository
        extends JpaRepository<
        FamilyMember,
        Long> {

    List<FamilyMember>
    findByGuardianId(Long guardianId);
}