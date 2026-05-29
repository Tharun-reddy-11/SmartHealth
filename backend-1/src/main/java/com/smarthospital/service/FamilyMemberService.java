package com.smarthospital.service;

import java.util.List;

import com.smarthospital.dto.FamilyMemberRequest;
import com.smarthospital.entity.FamilyMember;

public interface FamilyMemberService {

    FamilyMember addFamilyMember(
            FamilyMemberRequest request
    );

    List<FamilyMember>
    getFamilyMembers(
            Long guardianId
    );
}