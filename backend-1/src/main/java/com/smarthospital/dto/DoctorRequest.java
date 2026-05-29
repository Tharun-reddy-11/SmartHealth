package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class DoctorRequest {

    private String doctorName;

    private String specialization;

    private String qualification;

    private Integer experience;

    private Double consultationFee;

    private String availableDays;

    private String availableTime;

    private String imageUrl;

    private String certificateUrl;

    private String certificateDetails;

    private Long hospitalId;

    private Long departmentId;
}
