package com.smarthospital.dto;

import lombok.*;
import jakarta.validation.constraints.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class HospitalRequest {

    @NotBlank
    private String hospitalName;

    @NotBlank
    private String location;

    @NotBlank
    private String address;

    @NotBlank
    private String imageUrl;

    private String centerType;

    private String specialties;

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

    private String shortDescription;

    private String bloodGroupsAvailable;

    private String galleryImages;

    @NotNull
    @DecimalMin("0.0")
    @DecimalMax("5.0")
    private Double rating;

    @NotNull
    @Min(0)
    private Integer totalPatients;
}
