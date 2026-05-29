package com.smarthospital.entity;

import java.time.LocalDate;

import jakarta.persistence.*;

import lombok.*;

@Entity
@Table(name = "pregnancy_vaccinations")

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class PregnancyVaccination {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String vaccineName;

    private LocalDate vaccineDate;

    private Boolean completed;

    @ManyToOne
    @JoinColumn(name = "pregnancy_id")
    private Pregnancy pregnancy;
}