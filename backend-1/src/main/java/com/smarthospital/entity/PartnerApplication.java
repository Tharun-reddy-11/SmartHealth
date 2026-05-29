package com.smarthospital.entity;

import java.time.LocalDateTime;

import com.smarthospital.enums.PartnerApplicationStatus;
import com.smarthospital.enums.PartnerType;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "partner_applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PartnerApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private PartnerType partnerType;

    private String organizationName;

    private String ownerName;

    private String phone;

    private String email;

    private String city;

    private String address;

    private String licenseNumber;

    private String registrationNumber;

    private String bankAccount;

    private String ifscCode;

    private String servicesOffered;

    private String documentLinks;

    private String portalPassword;

    @Column(length = 1500)
    private String departments;

    @Column(length = 2000)
    private String doctorDetails;

    @Column(length = 1500)
    private String certificateDetails;

    @Column(length = 1500)
    private String billingAndPaymentDetails;

    @Column(length = 1500)
    private String imageLinks;

    @Enumerated(EnumType.STRING)
    private PartnerApplicationStatus status;

    private LocalDateTime createdAt;
}
