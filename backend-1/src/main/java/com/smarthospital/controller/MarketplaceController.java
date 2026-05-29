package com.smarthospital.controller;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.smarthospital.dto.CareRequestDto;
import com.smarthospital.dto.PartnerApplicationRequest;
import com.smarthospital.entity.CareRequest;
import com.smarthospital.entity.Doctor;
import com.smarthospital.entity.Hospital;
import com.smarthospital.entity.PartnerApplication;
import com.smarthospital.entity.User;
import com.smarthospital.enums.*;
import com.smarthospital.repository.CareRequestRepository;
import com.smarthospital.repository.DoctorRepository;
import com.smarthospital.repository.HospitalRepository;
import com.smarthospital.repository.PartnerApplicationRepository;
import com.smarthospital.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/marketplace")
@RequiredArgsConstructor
public class MarketplaceController {

    private final PartnerApplicationRepository partnerApplicationRepository;
    private final CareRequestRepository careRequestRepository;
    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final DoctorRepository doctorRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/partner-applications")
    public ResponseEntity<PartnerApplication> submitPartnerApplication(
            @Valid @RequestBody PartnerApplicationRequest request
    ) {

        PartnerApplication application = PartnerApplication.builder()
                .partnerType(PartnerType.valueOf(request.getPartnerType()))
                .organizationName(request.getOrganizationName())
                .ownerName(request.getOwnerName())
                .phone(request.getPhone())
                .email(request.getEmail())
                .city(request.getCity())
                .address(request.getAddress())
                .licenseNumber(request.getLicenseNumber())
                .registrationNumber(request.getRegistrationNumber())
                .bankAccount(request.getBankAccount())
                .ifscCode(request.getIfscCode())
                .servicesOffered(request.getServicesOffered())
                .documentLinks(request.getDocumentLinks())
                .portalPassword(resolvePortalPassword(request.getPortalPassword()))
                .departments(request.getDepartments())
                .doctorDetails(request.getDoctorDetails())
                .certificateDetails(request.getCertificateDetails())
                .billingAndPaymentDetails(request.getBillingAndPaymentDetails())
                .imageLinks(request.getImageLinks())
                .status(PartnerApplicationStatus.SUBMITTED)
                .createdAt(LocalDateTime.now())
                .build();

        return ResponseEntity.ok(partnerApplicationRepository.save(application));
    }

    @GetMapping("/partner-applications")
    public ResponseEntity<List<PartnerApplication>> getPartnerApplications() {
        return ResponseEntity.ok(partnerApplicationRepository.findAll());
    }

    @PatchMapping("/partner-applications/{id}/status")
    public ResponseEntity<PartnerApplication> updatePartnerApplicationStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) {

        PartnerApplication application = partnerApplicationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Partner application not found"));

        PartnerApplicationStatus applicationStatus = PartnerApplicationStatus.valueOf(status);
        application.setStatus(applicationStatus);

        if (applicationStatus == PartnerApplicationStatus.APPROVED) {
            Hospital center = createApprovedCenterIfMissing(application);
            createHospitalPortalAccountIfMissing(application, center);
        }

        return ResponseEntity.ok(partnerApplicationRepository.save(application));
    }

    @PostMapping("/care-requests")
    public ResponseEntity<CareRequest> createCareRequest(
            @Valid @RequestBody CareRequestDto request
    ) {

        enforcePatientAccess(request.getPatientId());

        User patient = userRepository.findById(request.getPatientId())
                .orElseThrow(() -> new RuntimeException("Patient not found"));

        Hospital hospital = request.getHospitalId() == null
                ? null
                : hospitalRepository.findById(request.getHospitalId())
                .orElseThrow(() -> new RuntimeException("Hospital not found"));

        CareRequestType requestType = CareRequestType.valueOf(request.getRequestType());
        PriorityLevel priorityLevel = request.getPriorityLevel() == null
                ? PriorityLevel.NORMAL
                : PriorityLevel.valueOf(request.getPriorityLevel());

        int eta = priorityLevel == PriorityLevel.HIGH ? 8 : priorityLevel == PriorityLevel.MEDIUM ? 20 : 35;

        CareRequest careRequest = CareRequest.builder()
                .patient(patient)
                .hospital(hospital)
                .requestType(requestType)
                .priorityLevel(priorityLevel)
                .pickupLocation(request.getPickupLocation())
                .destination(request.getDestination())
                .city(request.getCity() != null ? request.getCity() : hospital != null ? hospital.getLocation() : null)
                .preferredTime(request.getPreferredTime())
                .patientCondition(request.getPatientCondition())
                .notes(request.getNotes())
                .attachmentImage(request.getAttachmentImage())
                .status(CareRequestStatus.REQUESTED)
                .paymentStatus(PaymentStatus.NOT_REQUESTED)
                .assignedPartnerName(hospital != null ? hospital.getHospitalName() : assignPartner(requestType, priorityLevel))
                .estimatedMinutes(eta)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        CareRequest savedRequest = careRequestRepository.save(careRequest);
        publishCareRequestEvent(
                savedRequest,
                "New care request received",
                patient.getName() + " sent a " + requestType + " request to " + savedRequest.getAssignedPartnerName()
        );

        return ResponseEntity.ok(savedRequest);
    }

    @GetMapping("/care-requests")
    public ResponseEntity<List<CareRequest>> getAllCareRequests() {
        return ResponseEntity.ok(careRequestRepository.findAll());
    }

    @GetMapping("/care-requests/paged")
    public ResponseEntity<Page<CareRequest>> getAllCareRequestsPaged(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        return ResponseEntity.ok(careRequestRepository.findAll(PageRequest.of(page, size)));
    }

    @GetMapping("/care-requests/patient/{patientId}")
    public ResponseEntity<List<CareRequest>> getPatientCareRequests(
            @PathVariable Long patientId
    ) {
        enforcePatientAccess(patientId);
        return ResponseEntity.ok(careRequestRepository.findByPatientIdOrderByCreatedAtDesc(patientId));
    }

    @GetMapping("/care-requests/patient/{patientId}/paged")
    public ResponseEntity<Page<CareRequest>> getPatientCareRequestsPaged(
            @PathVariable Long patientId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        enforcePatientAccess(patientId);
        return ResponseEntity.ok(careRequestRepository.findByPatientIdOrderByCreatedAtDesc(patientId, PageRequest.of(page, size)));
    }

    @GetMapping("/care-requests/hospital/{hospitalId}")
    public ResponseEntity<List<CareRequest>> getHospitalCareRequests(
            @PathVariable Long hospitalId
    ) {
        enforceHospitalManagerAccess(hospitalId);
        return ResponseEntity.ok(careRequestRepository.findByHospitalIdOrderByCreatedAtDesc(hospitalId));
    }

    @GetMapping("/care-requests/hospital/{hospitalId}/paged")
    public ResponseEntity<Page<CareRequest>> getHospitalCareRequestsPaged(
            @PathVariable Long hospitalId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        enforceHospitalManagerAccess(hospitalId);
        return ResponseEntity.ok(careRequestRepository.findByHospitalIdOrderByCreatedAtDesc(hospitalId, PageRequest.of(page, size)));
    }

    @PatchMapping("/care-requests/{id}/status")
    public ResponseEntity<CareRequest> updateCareRequestStatus(
            @PathVariable Long id,
            @RequestParam String status
    ) {

        CareRequest careRequest = careRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Care request not found"));
        enforceHospitalManagerAccess(careRequest.getHospital() != null ? careRequest.getHospital().getId() : null);

        careRequest.setStatus(CareRequestStatus.valueOf(status));
        careRequest.setUpdatedAt(LocalDateTime.now());

        CareRequest savedRequest = careRequestRepository.save(careRequest);
        publishCareRequestEvent(
                savedRequest,
                "Care request status updated",
                "Request #" + savedRequest.getId() + " is now " + savedRequest.getStatus()
        );

        return ResponseEntity.ok(savedRequest);
    }

    @PatchMapping("/care-requests/{id}/routing")
    public ResponseEntity<CareRequest> routeCareRequest(
            @PathVariable Long id,
            @RequestBody CareRequestDto request
    ) {

        CareRequest careRequest = careRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Care request not found"));
        enforceHospitalManagerAccess(careRequest.getHospital() != null ? careRequest.getHospital().getId() : request.getHospitalId());

        if (request.getHospitalId() != null) {
            Hospital hospital = hospitalRepository.findById(request.getHospitalId())
                    .orElseThrow(() -> new RuntimeException("Hospital not found"));
            careRequest.setHospital(hospital);
            careRequest.setAssignedPartnerName(hospital.getHospitalName());
        }

        if (request.getAssignedDoctorId() != null) {
            Doctor doctor = doctorRepository.findById(request.getAssignedDoctorId())
                    .orElseThrow(() -> new RuntimeException("Doctor not found"));
            if (doctor.getApprovalStatus() != DoctorApprovalStatus.APPROVED) {
                throw new RuntimeException("Doctor must be approved before assignment");
            }
            careRequest.setAssignedDoctor(doctor);
        }

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            careRequest.setStatus(CareRequestStatus.valueOf(request.getStatus()));
        }

        if (request.getAssignedSlot() != null) {
            careRequest.setAssignedSlot(request.getAssignedSlot());
        }

        if (request.getBedNumber() != null) {
            careRequest.setBedNumber(request.getBedNumber());
        }

        if (request.getBedHoldCode() != null) {
            careRequest.setBedHoldCode(request.getBedHoldCode());
        }

        if (request.getBillAmount() != null) {
            careRequest.setBillAmount(request.getBillAmount());
            if (careRequest.getPaymentStatus() == null
                    || careRequest.getPaymentStatus() == PaymentStatus.NOT_REQUESTED) {
                careRequest.setPaymentStatus(PaymentStatus.PAYMENT_DUE);
            }
        }

        if (request.getBillDescription() != null) {
            careRequest.setBillDescription(request.getBillDescription());
        }

        if (request.getBillImage() != null) {
            careRequest.setBillImage(request.getBillImage());
            if (careRequest.getPaymentStatus() == null
                    || careRequest.getPaymentStatus() == PaymentStatus.NOT_REQUESTED) {
                careRequest.setPaymentStatus(PaymentStatus.PAYMENT_DUE);
            }
        }

        if (request.getPaymentStatus() != null && !request.getPaymentStatus().isBlank()) {
            careRequest.setPaymentStatus(PaymentStatus.valueOf(request.getPaymentStatus()));
        }

        if (request.getPaymentMethod() != null) {
            careRequest.setPaymentMethod(request.getPaymentMethod());
        }

        if (request.getPaymentReference() != null) {
            careRequest.setPaymentReference(request.getPaymentReference());
        }

        if (request.getAmountPaid() != null) {
            careRequest.setAmountPaid(request.getAmountPaid());
        }

        if (request.getReportTitle() != null) {
            careRequest.setReportTitle(request.getReportTitle());
        }

        if (request.getReportImage() != null) {
            careRequest.setReportImage(request.getReportImage());
        }

        if (request.getReportNotes() != null) {
            careRequest.setReportNotes(request.getReportNotes());
        }

        if (request.getHospitalNotes() != null) {
            careRequest.setHospitalNotes(request.getHospitalNotes());
        }

        if (request.getEstimatedMinutes() != null) {
            careRequest.setEstimatedMinutes(request.getEstimatedMinutes());
        }

        careRequest.setUpdatedAt(LocalDateTime.now());

        CareRequest savedRequest = careRequestRepository.save(careRequest);
        String updateTitle = savedRequest.getBillAmount() != null || savedRequest.getReportTitle() != null
                ? "Bill/report update from hospital"
                : "Hospital routing updated";
        publishCareRequestEvent(
                savedRequest,
                updateTitle,
                "Request #" + savedRequest.getId() + " was updated with hospital routing, bill, report, or payment details"
        );

        return ResponseEntity.ok(savedRequest);
    }

    @PatchMapping("/care-requests/{id}/payment")
    public ResponseEntity<CareRequest> payCareRequest(
            @PathVariable Long id,
            @RequestBody CareRequestDto request
    ) {

        CareRequest careRequest = careRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Care request not found"));

        if (careRequest.getPatient() == null || careRequest.getPatient().getId() == null) {
            throw new RuntimeException("Care request is not linked to a patient");
        }

        enforcePatientAccess(careRequest.getPatient().getId());

        if (careRequest.getBillAmount() == null || careRequest.getBillAmount() <= 0) {
            throw new RuntimeException("Hospital bill is not uploaded yet");
        }

        if (careRequest.getPaymentStatus() == PaymentStatus.PAID) {
            return ResponseEntity.ok(careRequest);
        }

        careRequest.setAmountPaid(request.getAmountPaid() != null ? request.getAmountPaid() : careRequest.getBillAmount());
        careRequest.setPaymentMethod(
                request.getPaymentMethod() != null && !request.getPaymentMethod().isBlank()
                        ? request.getPaymentMethod()
                        : "SmartHealth demo payment"
        );
        careRequest.setPaymentReference(
                request.getPaymentReference() != null && !request.getPaymentReference().isBlank()
                        ? request.getPaymentReference()
                        : "SH-PAY-" + careRequest.getId() + "-" + System.currentTimeMillis()
        );
        careRequest.setPaymentStatus(PaymentStatus.PAID);
        careRequest.setPaidAt(LocalDateTime.now());
        careRequest.setUpdatedAt(LocalDateTime.now());

        CareRequest savedRequest = careRequestRepository.save(careRequest);
        publishCareRequestEvent(
                savedRequest,
                "Payment received",
                "Payment of Rs. " + Math.round(savedRequest.getAmountPaid()) + " received for request #" + savedRequest.getId()
        );

        return ResponseEntity.ok(savedRequest);
    }

    private Hospital createApprovedCenterIfMissing(PartnerApplication application) {
        if (application.getOrganizationName() == null || application.getAddress() == null) {
            return null;
        }

        boolean alreadyLive = hospitalRepository.existsByHospitalNameIgnoreCaseAndAddressIgnoreCase(
                application.getOrganizationName(),
                application.getAddress()
        );

        if (alreadyLive) {
            return hospitalRepository.findAll()
                    .stream()
                    .filter(hospital -> hospital.getHospitalName().equalsIgnoreCase(application.getOrganizationName())
                            && hospital.getAddress().equalsIgnoreCase(application.getAddress()))
                    .findFirst()
                    .orElse(null);
        }

        Hospital hospital = Hospital.builder()
                .hospitalName(application.getOrganizationName())
                .location(application.getCity())
                .address(application.getAddress())
                .imageUrl(resolvePrimaryImage(application.getImageLinks()))
                .centerType(resolveCenterType(application.getPartnerType()))
                .specialties(resolveSpecialties(application))
                .services(application.getServicesOffered())
                .phone(application.getPhone())
                .operatingHours("Mon-Sat, 8:00 AM - 8:00 PM")
                .emergencyBeds(application.getPartnerType() == PartnerType.HOSPITAL ? 8 : 0)
                .ambulanceAvailable(application.getPartnerType() == PartnerType.HOSPITAL
                        || application.getPartnerType() == PartnerType.AMBULANCE_NETWORK)
                .openNow(true)
                .rating(4.4)
                .totalPatients(0)
                .crowdStatus("LOW")
                .build();

        return hospitalRepository.save(hospital);
    }

    private void createHospitalPortalAccountIfMissing(PartnerApplication application, Hospital hospital) {
        if (application.getEmail() == null || application.getEmail().isBlank()
                || application.getPortalPassword() == null || application.getPortalPassword().isBlank()) {
            return;
        }

        if (userRepository.findByEmail(application.getEmail()).isPresent()) {
            application.setPortalPassword(null);
            return;
        }

        User portalUser = User.builder()
                .name(application.getOrganizationName())
                .email(application.getEmail())
                .phone(application.getPhone())
                .password(application.getPortalPassword())
                .hospitalId(hospital != null ? hospital.getId() : null)
                .role(Role.ROLE_HOSPITAL)
                .build();

        userRepository.save(portalUser);
        application.setPortalPassword(null);
    }

    private String resolvePortalPassword(String portalPassword) {
        if (portalPassword == null || portalPassword.isBlank()) {
            throw new RuntimeException("Hospital portal password is required");
        }

        return passwordEncoder.encode(portalPassword);
    }

    private String resolvePrimaryImage(String imageLinks) {
        if (imageLinks == null || imageLinks.isBlank()) {
            return "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80";
        }

        return imageLinks.split(",")[0].trim();
    }

    private String resolveCenterType(PartnerType partnerType) {
        return switch (partnerType) {
            case HOSPITAL -> "Hospital";
            case MEDICAL_CENTER -> "Medical Center";
            case DIAGNOSTIC_CENTER -> "Diagnosis Center";
            case BLOOD_CENTER -> "Blood Center";
            case MEDICAL_STORE -> "Medical Store";
            case AMBULANCE_NETWORK -> "Ambulance Network";
        };
    }

    private String resolveSpecialties(PartnerApplication application) {
        return List.of(
                        application.getDepartments(),
                        application.getDoctorDetails(),
                        application.getServicesOffered()
                )
                .stream()
                .filter(value -> value != null && !value.isBlank())
                .reduce((left, right) -> left + ", " + right)
                .orElse(resolveCenterType(application.getPartnerType()));
    }

    private void publishCareRequestEvent(
            CareRequest careRequest,
            String title,
            String message
    ) {
        Map<String, Object> payload = new HashMap<>();
        payload.put("type", "CARE_REQUEST_UPDATED");
        payload.put("requestId", careRequest.getId());
        payload.put("status", careRequest.getStatus());
        payload.put("title", title);
        payload.put("message", message);
        payload.put("careRequest", careRequest);
        payload.put("createdAt", LocalDateTime.now());

        messagingTemplate.convertAndSend("/topic/care-requests", (Object) payload);
        messagingTemplate.convertAndSend("/topic/admin/care-requests", (Object) payload);

        if (careRequest.getPatient() != null && careRequest.getPatient().getId() != null) {
            messagingTemplate.convertAndSend(
                    "/topic/care-requests/patient/" + careRequest.getPatient().getId(),
                    (Object) payload
            );
        }

        if (careRequest.getHospital() != null && careRequest.getHospital().getId() != null) {
            messagingTemplate.convertAndSend(
                    "/topic/care-requests/hospital/" + careRequest.getHospital().getId(),
                    (Object) payload
            );
        }
    }

    private String assignPartner(CareRequestType type, PriorityLevel priority) {
        if (type == CareRequestType.AMBULANCE) {
            return priority == PriorityLevel.HIGH ? "Nearest ALS ambulance" : "City ambulance network";
        }

        if (type == CareRequestType.DIAGNOSTIC_TEST) {
            return "Verified diagnostic center";
        }

        if (type == CareRequestType.BLOOD_REQUEST || type == CareRequestType.BLOOD_DONATION) {
            return "Nearby blood center";
        }

        if (type == CareRequestType.MEDICINE_DELIVERY) {
            return "Partner pharmacy";
        }

        return "SmartHealth care desk";
    }

    private void enforceHospitalManagerAccess(Long requestedHospitalId) {
        if (requestedHospitalId == null) {
            return;
        }

        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            return;
        }

        String email = String.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        User currentUser = userRepository.findByEmail(email).orElse(null);
        if (currentUser == null) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_ADMIN || currentUser.getRole() == Role.ROLE_SUPER_ADMIN) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_HOSPITAL
                && (currentUser.getHospitalId() == null || !currentUser.getHospitalId().equals(requestedHospitalId))) {
            throw new RuntimeException("Access denied for this hospital");
        }
    }

    private void enforcePatientAccess(Long requestedPatientId) {
        if (requestedPatientId == null) {
            return;
        }

        if (SecurityContextHolder.getContext().getAuthentication() == null) {
            return;
        }

        String email = String.valueOf(SecurityContextHolder.getContext().getAuthentication().getPrincipal());
        User currentUser = userRepository.findByEmail(email).orElse(null);
        if (currentUser == null) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_ADMIN || currentUser.getRole() == Role.ROLE_SUPER_ADMIN) {
            return;
        }

        if (currentUser.getRole() == Role.ROLE_USER && !currentUser.getId().equals(requestedPatientId)) {
            throw new RuntimeException("Access denied for this patient");
        }
    }
}
