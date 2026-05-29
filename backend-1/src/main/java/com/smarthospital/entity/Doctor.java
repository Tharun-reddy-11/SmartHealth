package com.smarthospital.entity;

import com.smarthospital.enums.DoctorApprovalStatus;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "doctors")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String doctorName;

    private String specialization;

    private String qualification;

    private Integer experience;

    private Double consultationFee;

    private String availableDays;

    private String availableTime;

    private String imageUrl;

    @Enumerated(EnumType.STRING)
    private DoctorApprovalStatus approvalStatus;

    @Column(length = 1200)
    private String certificateUrl;

    @Column(length = 1200)
    private String certificateDetails;

    @Column(length = 1200)
    private String reviewNotes;

    @ManyToOne
    @JoinColumn(name = "hospital_id")
    private Hospital hospital;

    @ManyToOne
    @JoinColumn(name = "department_id")
    private Department department;
}
