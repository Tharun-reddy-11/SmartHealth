package com.smarthospital.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.PregnancyRequest;
import com.smarthospital.entity.Pregnancy;
import com.smarthospital.service.PregnancyService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/pregnancy")
@RequiredArgsConstructor
@CrossOrigin("*")

public class PregnancyController {

    private final PregnancyService
            pregnancyService;

    @PostMapping
    public ResponseEntity<Pregnancy>
    createPregnancy(
            @RequestBody PregnancyRequest request
    ) {

        return ResponseEntity.ok(
                pregnancyService
                        .createPregnancy(request)
        );
    }

    @GetMapping("/mother/{motherId}")
    public ResponseEntity<List<Pregnancy>>
    getMotherPregnancies(
            @PathVariable Long motherId
    ) {

        return ResponseEntity.ok(
                pregnancyService
                        .getMotherPregnancies(
                                motherId
                        )
        );
    }
}