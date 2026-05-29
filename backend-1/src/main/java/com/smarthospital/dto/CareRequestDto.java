package com.smarthospital.dto;

import lombok.*;
import jakarta.validation.constraints.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CareRequestDto {
    @NotNull
    private Long patientId;
    private Long hospitalId;
    private Long assignedDoctorId;
    @NotBlank
    private String requestType;
    private String priorityLevel;
    @NotBlank
    private String pickupLocation;
    private String destination;
    private String city;
    @NotBlank
    private String preferredTime;
    @NotBlank
    private String patientCondition;
    private String notes;
    private String attachmentImage;
    private String status;
    private String assignedSlot;
    private String bedNumber;
    private String bedHoldCode;
    private Double billAmount;
    private Double amountPaid;
    private String billDescription;
    private String billImage;
    private String paymentStatus;
    private String paymentMethod;
    private String paymentReference;
    private String reportTitle;
    private String reportImage;
    private String reportNotes;
    private String hospitalNotes;
    private Integer estimatedMinutes;
}
