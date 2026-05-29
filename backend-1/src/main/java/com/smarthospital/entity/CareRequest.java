package com.smarthospital.entity;

import java.time.LocalDateTime;

import com.smarthospital.enums.CareRequestStatus;
import com.smarthospital.enums.CareRequestType;
import com.smarthospital.enums.PaymentStatus;
import com.smarthospital.enums.PriorityLevel;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "care_requests")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CareRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    private User patient;

    @ManyToOne
    private Hospital hospital;

    @ManyToOne
    private Doctor assignedDoctor;

    @Enumerated(EnumType.STRING)
    private CareRequestType requestType;

    @Enumerated(EnumType.STRING)
    private PriorityLevel priorityLevel;

    private String pickupLocation;

    private String destination;

    private String city;

    private String preferredTime;

    private String patientCondition;

    private String notes;

    @Lob
    private String attachmentImage;

    private String assignedSlot;

    private String bedNumber;

    private String bedHoldCode;

    private Double billAmount;

    private Double amountPaid;

    @Column(length = 1200)
    private String billDescription;

    @Lob
    private String billImage;

    private String paymentMethod;

    private String paymentReference;

    private LocalDateTime paidAt;

    private String reportTitle;

    @Lob
    private String reportImage;

    @Column(length = 1500)
    private String reportNotes;

    @Column(length = 1500)
    private String hospitalNotes;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    @Enumerated(EnumType.STRING)
    private CareRequestStatus status;

    private String assignedPartnerName;

    private Integer estimatedMinutes;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}
