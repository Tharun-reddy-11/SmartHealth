package com.smarthospital.dto;

import lombok.*;
import jakarta.validation.constraints.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class RegisterRequest {

    private String name;

    @NotBlank
    @Email
    private String email;

    @NotBlank
    @Size(min = 6, max = 120)
    private String password;

    @NotBlank
    @Size(min = 10, max = 15)
    private String phone;

    @NotNull
    @Min(1)
    @Max(120)
    private Integer age;

    @NotNull
    @DecimalMin(value = "1.0")
    @DecimalMax(value = "500.0")
    private Double weight;

    @NotBlank
    private String gender;

    private String bloodGroup;

    @NotBlank
    private String diseaseHistory;

    @NotBlank
    private String allergies;

    private String previousReportImage;

    private String previousTabletImage;

    private String confirmPassword;

    private String role;
}
