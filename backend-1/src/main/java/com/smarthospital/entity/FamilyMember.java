package com.smarthospital.entity;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(name = "family_members")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class FamilyMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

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

    @ManyToOne
    @JoinColumn(name = "guardian_id")
    private User guardian;
}