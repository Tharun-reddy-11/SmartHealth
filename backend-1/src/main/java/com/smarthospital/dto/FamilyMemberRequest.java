package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class FamilyMemberRequest {

    private String fullName;

    private Integer age;

    private String gender;

    private String relationType;

    private String bloodGroup;

    private String emergencyContact;

    private Boolean dependent;

    private Boolean elderly;

    private String medicalConditions;

    private String allergies;

    private Long guardianId;
}