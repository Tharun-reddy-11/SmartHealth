package com.smarthospital.service;

public interface QueueService {

    void moveQueueForward(
            Long doctorId
    );
}