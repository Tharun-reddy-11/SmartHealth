package com.smarthospital.service.impl;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smarthospital.dto.PregnancyRequest;
import com.smarthospital.entity.Pregnancy;
import com.smarthospital.entity.User;
import com.smarthospital.repository.PregnancyRepository;
import com.smarthospital.repository.UserRepository;
import com.smarthospital.service.PregnancyService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class PregnancyServiceImpl
        implements PregnancyService {

    private final PregnancyRepository
            pregnancyRepository;

    private final UserRepository
            userRepository;

    @Override
    public Pregnancy createPregnancy(
            PregnancyRequest request
    ) {

        User mother =
                userRepository.findById(
                        request.getMotherId()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Mother not found"
                        ));

        LocalDate lastPeriodDate =
                LocalDate.parse(
                        request.getLastPeriodDate()
                );

        LocalDate dueDate =
                lastPeriodDate.plusDays(280);

        long weeks =
                ChronoUnit.WEEKS.between(
                        lastPeriodDate,
                        LocalDate.now()
                );

        Pregnancy pregnancy =
                Pregnancy.builder()
                        .lastPeriodDate(
                                lastPeriodDate
                        )
                        .dueDate(dueDate)
                        .currentWeek((int) weeks)
                        .weight(request.getWeight())
                        .waterIntake(
                                request.getWaterIntake()
                        )
                        .bloodPressure(
                                request.getBloodPressure()
                        )
                        .babyMovement(
                                request.getBabyMovement()
                        )
                        .emergencyAlert(false)
                        .notes(request.getNotes())
                        .mother(mother)
                        .build();

        return pregnancyRepository.save(
                pregnancy
        );
    }

    @Override
    public List<Pregnancy>
    getMotherPregnancies(Long motherId) {

        return pregnancyRepository
                .findByMotherId(motherId);
    }
}