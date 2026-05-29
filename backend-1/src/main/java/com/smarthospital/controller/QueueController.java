package com.smarthospital.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.service.QueueService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/queue")
@RequiredArgsConstructor
@CrossOrigin("*")

public class QueueController {

    private final QueueService queueService;

    @PostMapping("/move/{doctorId}")
    public ResponseEntity<String>
    moveQueueForward(
            @PathVariable Long doctorId
    ) {

        queueService.moveQueueForward(
                doctorId
        );

        return ResponseEntity.ok(
                "Queue Updated"
        );
    }
}