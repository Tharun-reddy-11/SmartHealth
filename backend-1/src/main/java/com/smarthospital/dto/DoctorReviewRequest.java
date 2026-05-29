package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class DoctorReviewRequest {

    private String status;

    private String reviewNotes;
}
