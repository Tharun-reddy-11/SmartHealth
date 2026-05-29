package com.smarthospital.service.impl;

import java.util.List;

import org.springframework.stereotype.Service;

import com.smarthospital.dto.FamilyMemberRequest;
import com.smarthospital.entity.FamilyMember;
import com.smarthospital.entity.User;
import com.smarthospital.repository.FamilyMemberRepository;
import com.smarthospital.repository.UserRepository;
import com.smarthospital.service.FamilyMemberService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class FamilyMemberServiceImpl
        implements FamilyMemberService {

    private final FamilyMemberRepository
            familyMemberRepository;

    private final UserRepository
            userRepository;

    @Override
    public FamilyMember addFamilyMember(
            FamilyMemberRequest request
    ) {

        User guardian =
                userRepository.findById(
                        request.getGuardianId()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Guardian not found"
                        ));

        FamilyMember familyMember =
                FamilyMember.builder()
                        .fullName(
                                request.getFullName()
                        )
                        .age(request.getAge())
                        .gender(
                                request.getGender()
                        )
                        .relationType(
                                request.getRelationType()
                        )
                        .bloodGroup(
                                request.getBloodGroup()
                        )
                        .emergencyContact(
                                request
                                        .getEmergencyContact()
                        )
                        .dependent(
                                request.getDependent()
                        )
                        .elderly(
                                request.getElderly()
                        )
                        .medicalConditions(
                                request
                                        .getMedicalConditions()
                        )
                        .allergies(
                                request.getAllergies()
                        )
                        .guardian(guardian)
                        .build();

        return familyMemberRepository.save(
                familyMember
        );
    }

    @Override
    public List<FamilyMember>
    getFamilyMembers(
            Long guardianId
    ) {

        return familyMemberRepository
                .findByGuardianId(
                        guardianId
                );
    }
}