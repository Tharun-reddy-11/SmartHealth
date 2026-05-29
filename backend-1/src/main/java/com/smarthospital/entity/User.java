package com.smarthospital.entity;

import com.smarthospital.enums.Role;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(unique = true)
    private String email;

    private String password;

    private String phone;

    private Integer age;

    private Double weight;

    private String gender;

    private String bloodGroup;

    @Column(length = 1200)
    private String diseaseHistory;

    @Column(length = 1200)
    private String allergies;

    @Lob
    private String previousReportImage;

    @Lob
    private String previousTabletImage;

    private Long hospitalId;

    @Enumerated(EnumType.STRING)
    private Role role;
}
