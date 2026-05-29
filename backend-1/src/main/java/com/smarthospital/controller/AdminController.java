package com.smarthospital.controller;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.entity.CareRequest;
import com.smarthospital.entity.User;
import com.smarthospital.enums.CareRequestStatus;
import com.smarthospital.enums.PartnerApplicationStatus;
import com.smarthospital.enums.PaymentStatus;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.CareRequestRepository;
import com.smarthospital.repository.PartnerApplicationRepository;
import com.smarthospital.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final CareRequestRepository careRequestRepository;
    private final PartnerApplicationRepository partnerApplicationRepository;
    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/patients")
    public ResponseEntity<List<User>> getPatients() {
        return ResponseEntity.ok(userRepository.findByRole(Role.ROLE_USER));
    }

    @DeleteMapping("/patients/{patientId}")
    public ResponseEntity<Map<String, Object>> deletePatient(
            @PathVariable Long patientId
    ) {
        User patient = userRepository.findById(patientId)
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        if (patient.getRole() != Role.ROLE_USER) {
            throw new RuntimeException("Only patient accounts can be removed from this endpoint");
        }

        jdbcTemplate.update("DELETE FROM care_requests WHERE patient_id = ?", patientId);
        jdbcTemplate.update("DELETE FROM prescriptions WHERE patient_id = ?", patientId);
        jdbcTemplate.update("DELETE FROM medical_records WHERE patient_id = ?", patientId);
        jdbcTemplate.update("DELETE FROM appointments WHERE patient_id = ?", patientId);
        jdbcTemplate.update("DELETE FROM family_members WHERE guardian_id = ?", patientId);
        jdbcTemplate.update("DELETE FROM pregnancies WHERE mother_id = ?", patientId);
        userRepository.delete(patient);

        return ResponseEntity.ok(Map.of(
                "deleted", true,
                "patientId", patientId
        ));
    }

    @GetMapping("/finance")
    public ResponseEntity<Map<String, Object>> getFinanceSummary() {
        List<CareRequest> requests = careRequestRepository.findAll();

        double totalBilled = requests.stream()
                .filter(request -> request.getBillAmount() != null)
                .mapToDouble(CareRequest::getBillAmount)
                .sum();

        double totalPaid = requests.stream()
                .filter(request -> request.getPaymentStatus() == PaymentStatus.PAID)
                .filter(request -> request.getAmountPaid() != null)
                .mapToDouble(CareRequest::getAmountPaid)
                .sum();

        long completedRequests = requests.stream()
                .filter(request -> request.getStatus() == CareRequestStatus.COMPLETED)
                .count();

        long openRequests = requests.stream()
                .filter(request -> request.getStatus() != CareRequestStatus.COMPLETED
                        && request.getStatus() != CareRequestStatus.CANCELLED
                        && request.getStatus() != CareRequestStatus.REJECTED)
                .count();

        long pendingBills = requests.stream()
                .filter(request -> request.getBillAmount() == null)
                .count();

        long pendingPayments = requests.stream()
                .filter(request -> request.getBillAmount() != null)
                .filter(request -> request.getPaymentStatus() == null
                        || request.getPaymentStatus() == PaymentStatus.PAYMENT_DUE)
                .count();

        long refundQueue = requests.stream()
                .filter(request -> request.getBillAmount() != null)
                .filter(request -> request.getStatus() == CareRequestStatus.CANCELLED
                        || request.getStatus() == CareRequestStatus.REJECTED)
                .count();

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("totalBilled", totalBilled);
        summary.put("totalPaid", totalPaid);
        summary.put("totalEarnings", totalPaid);
        summary.put("completedRequests", completedRequests);
        summary.put("openRequests", openRequests);
        summary.put("pendingBills", pendingBills);
        summary.put("pendingPayments", pendingPayments);
        summary.put("refundQueue", refundQueue);
        summary.put("pendingPartnerApprovals", partnerApplicationRepository
                .findAll()
                .stream()
                .filter(application -> application.getStatus() == PartnerApplicationStatus.SUBMITTED
                        || application.getStatus() == PartnerApplicationStatus.UNDER_REVIEW)
                .count());

        return ResponseEntity.ok(summary);
    }
}
