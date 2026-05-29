package com.smarthospital.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.DashboardAnalyticsResponse;
import com.smarthospital.service.AnalyticsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin("*")

public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardAnalyticsResponse>
    getDashboardAnalytics() {

        return ResponseEntity.ok(
                analyticsService
                        .getDashboardAnalytics()
        );
    }
}