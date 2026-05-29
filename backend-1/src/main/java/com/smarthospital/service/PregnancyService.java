package com.smarthospital.service;

import java.util.List;

import com.smarthospital.dto.PregnancyRequest;
import com.smarthospital.entity.Pregnancy;

public interface PregnancyService {

    Pregnancy createPregnancy(
            PregnancyRequest request
    );

    List<Pregnancy> getMotherPregnancies(
            Long motherId
    );
}