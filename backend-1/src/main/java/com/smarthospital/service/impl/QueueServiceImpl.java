package com.smarthospital.service.impl;

import java.time.LocalDate;
import java.util.List;

import org.springframework.messaging.simp.SimpMessagingTemplate;

import org.springframework.stereotype.Service;

import com.smarthospital.dto.QueueUpdateResponse;
import com.smarthospital.entity.Appointment;
import com.smarthospital.repository.AppointmentRepository;
import com.smarthospital.service.QueueService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class QueueServiceImpl
        implements QueueService {

    private final AppointmentRepository
            appointmentRepository;

    private final SimpMessagingTemplate
            messagingTemplate;

    @Override
    public void moveQueueForward(
            Long doctorId
    ) {

        List<Appointment> appointments =
                appointmentRepository
                        .findByDoctorIdAndAppointmentDateOrderByTokenNumberAsc(
                                doctorId,
                                LocalDate.now()
                        );

        for (int i = 0;
             i < appointments.size();
             i++) {

            Appointment appointment =
                    appointments.get(i);

            int queuePosition = i + 1;

            appointment.setQueuePosition(
                    queuePosition
            );

            appointmentRepository.save(
                    appointment
            );

            QueueUpdateResponse response =
                    QueueUpdateResponse
                            .builder()
                            .appointmentId(
                                    appointment.getId()
                            )
                            .tokenNumber(
                                    appointment.getTokenNumber()
                            )
                            .queuePosition(
                                    queuePosition
                            )
                            .patientsBeforeYou(
                                    queuePosition - 1
                            )
                            .message(
                                    "Queue Updated"
                            )
                            .build();

            messagingTemplate.convertAndSend(
                    "/topic/queue/" +
                            appointment.getId(),
                    response
            );
        }
    }
}