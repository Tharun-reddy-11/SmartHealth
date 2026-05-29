package com.smarthospital.dto;

import lombok.*;
import jakarta.validation.constraints.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PartnerApplicationRequest {
    @NotBlank
    private String partnerType;
    @NotBlank
    private String organizationName;
    @NotBlank
    private String ownerName;
    @NotBlank
    private String phone;
    @NotBlank
    @Email
    private String email;
    @NotBlank
    private String city;
    @NotBlank
    private String address;
    private String licenseNumber;
    private String registrationNumber;
    private String bankAccount;
    private String ifscCode;
    private String servicesOffered;
    private String documentLinks;

    private String portalPassword;

    private String departments;

    private String doctorDetails;

    private String certificateDetails;

    private String billingAndPaymentDetails;

    private String imageLinks;
}
