package com.smarthospital.service.impl;

import java.time.LocalDate;
import java.util.List;

import org.springframework.stereotype.Service;

import com.smarthospital.dto.MedicalRecordRequest;
import com.smarthospital.entity.*;
import com.smarthospital.repository.*;
import com.smarthospital.service.MedicalRecordService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class MedicalRecordServiceImpl
        implements MedicalRecordService {

    private final MedicalRecordRepository medicalRecordRepository;

    private final UserRepository userRepository;

    private final DoctorRepository doctorRepository;

    private final AppointmentRepository appointmentRepository;

    @Override
    public MedicalRecord createMedicalRecord(
            MedicalRecordRequest request
    ) {

        User patient = userRepository.findById(
                request.getPatientId()
        ).orElseThrow(() ->
                new RuntimeException("Patient not found"));

        Doctor doctor = doctorRepository.findById(
                request.getDoctorId()
        ).orElseThrow(() ->
                new RuntimeException("Doctor not found"));

        Appointment appointment =
                appointmentRepository.findById(
                        request.getAppointmentId()
                ).orElseThrow(() ->
                        new RuntimeException(
                                "Appointment not found"
                        ));

        MedicalRecord medicalRecord =
                MedicalRecord.builder()
                        .visitDate(LocalDate.now())
                        .symptoms(request.getSymptoms())
                        .diagnosis(request.getDiagnosis())
                        .prescribedMedicines(
                                request.getPrescribedMedicines()
                        )
                        .allergies(request.getAllergies())
                        .chronicDiseases(
                                request.getChronicDiseases()
                        )
                        .bloodGroup(request.getBloodGroup())
                        .height(request.getHeight())
                        .weight(request.getWeight())
                        .bp(request.getBp())
                        .sugarLevel(request.getSugarLevel())
                        .notes(request.getNotes())
                        .reportUrl(request.getReportUrl())
                        .patient(patient)
                        .doctor(doctor)
                        .appointment(appointment)
                        .build();

        return medicalRecordRepository.save(
                medicalRecord
        );
    }

    @Override
    public List<MedicalRecord>
    getPatientMedicalHistory(Long patientId) {

        return medicalRecordRepository
                .findByPatientIdOrderByVisitDateDesc(
                        patientId
                );
    }
}