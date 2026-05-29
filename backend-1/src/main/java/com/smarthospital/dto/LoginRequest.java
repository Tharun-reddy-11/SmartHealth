package com.smarthospital.dto;

import lombok.*;
import jakarta.validation.constraints.NotBlank;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor

public class LoginRequest {

    private String email;

    private String emailOrPhone;

    @NotBlank
    private String password;
}
