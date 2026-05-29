package com.smarthospital.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "hospitals")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class Hospital {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String hospitalName;

    private String location;

    private String address;

    private String imageUrl;

    private String centerType;

    @Column(length = 1200)
    private String specialties;

    @Column(length = 1200)
    private String services;

    private String phone;

    private String emergencyContact;

    private String email;

    private String state;

    private String operatingHours;

    private Double latitude;

    private Double longitude;

    private Integer emergencyBeds;

    private Boolean ambulanceAvailable;

    private Boolean bloodBankAvailable;

    private Boolean icuAvailable;

    private Boolean twentyFourSeven;

    private Boolean openNow;

    private Integer bedAvailability;

    private Integer reviewsCount;

    private Integer popularityScore;

    @Column(length = 1200)
    private String shortDescription;

    @Column(length = 1200)
    private String bloodGroupsAvailable;

    @Column(length = 2500)
    private String galleryImages;

    private Double rating;

    private Integer totalPatients;

    private String crowdStatus;

    @Transient
    private Long availableDoctorsCount;
}
