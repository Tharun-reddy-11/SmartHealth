package com.smarthospital.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class AuthResponse {

    private Long id;

    private String token;

    private String role;

    private String name;

    private String email;

    private String phone;

    private Integer age;

    private Double weight;

    private String gender;

    private String bloodGroup;

    private Long hospitalId;
}
