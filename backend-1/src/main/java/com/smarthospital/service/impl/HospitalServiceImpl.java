package com.smarthospital.service.impl;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.smarthospital.dto.HospitalRequest;
import com.smarthospital.entity.Hospital;
import com.smarthospital.entity.User;
import com.smarthospital.enums.DoctorApprovalStatus;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.DoctorRepository;
import com.smarthospital.repository.HospitalRepository;
import com.smarthospital.repository.UserRepository;
import com.smarthospital.service.HospitalService;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor

public class HospitalServiceImpl implements HospitalService {

    private static final Set<String> LEGACY_SEED_CENTER_NAMES = Set.of(
            "apollo smart care",
            "care city hospital",
            "motherhood plus clinic",
            "rainbow children care",
            "omega cancer institute",
            "fernandez women care",
            "yashoda heart & neuro",
            "kims multi specialty",
            "aig digestive care",
            "lv prasad eye care",
            "vijaya diagnostics hub",
            "apollo diagnostics",
            "red cross blood center",
            "lifeshare blood bank",
            "apollo pharmacy plus",
            "medplus care store",
            "manipal emergency care",
            "sunrise maternity center",
            "little stars pediatrics",
            "vizag cancer centre",
            "prime kidney care",
            "metro dental studio",
            "safelife ambulance network",
            "tesla mri diagnostics",
            "mother & baby clinic",
            "healthfirst general hospital",
            "city bone & joint",
            "bhopal memorial care desk",
            "goa medical college desk",
            "sri sai blood bank",
            "quickmeds 24x7",
            "elite path labs",
            "narayana cardiac care",
            "mindcare neuro clinic",
            "complete care super specialty",
            "vision plus eye hospital",
            "smilecraft dental hospital",
            "orthocare advanced center",
            "apollo cardio prime",
            "rescueline ambulance grid",
            "rapid emergency trauma unit",
            "kidshope child hospital",
            "scansure imaging center",
            "lifeflow blood services",
            "meditrust family clinic"
    );

    private final HospitalRepository hospitalRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;

    @Override
    public Hospital addHospital(HospitalRequest request) {

        String crowdStatus;

        if (request.getTotalPatients() <= 20) {
            crowdStatus = "LOW";
        }

        else if (request.getTotalPatients() <= 50) {
            crowdStatus = "MEDIUM";
        }

        else {
            crowdStatus = "HIGH";
        }

        Hospital hospital = Hospital.builder()
                .hospitalName(request.getHospitalName())
                .location(request.getLocation())
                .address(request.getAddress())
                .imageUrl(request.getImageUrl())
                .centerType(request.getCenterType())
                .specialties(request.getSpecialties())
                .services(request.getServices())
                .phone(request.getPhone())
                .emergencyContact(request.getEmergencyContact())
                .email(request.getEmail())
                .state(request.getState())
                .operatingHours(request.getOperatingHours())
                .latitude(request.getLatitude())
                .longitude(request.getLongitude())
                .emergencyBeds(request.getEmergencyBeds())
                .ambulanceAvailable(request.getAmbulanceAvailable())
                .bloodBankAvailable(request.getBloodBankAvailable())
                .icuAvailable(request.getIcuAvailable())
                .twentyFourSeven(request.getTwentyFourSeven())
                .openNow(request.getOpenNow())
                .bedAvailability(request.getBedAvailability())
                .reviewsCount(request.getReviewsCount())
                .popularityScore(request.getPopularityScore())
                .shortDescription(request.getShortDescription())
                .bloodGroupsAvailable(request.getBloodGroupsAvailable())
                .galleryImages(request.getGalleryImages())
                .rating(request.getRating())
                .totalPatients(request.getTotalPatients())
                .crowdStatus(crowdStatus)
                .build();

        return enrichHospital(hospitalRepository.save(hospital));
    }

    @Override
    public List<Hospital> getAllHospitals() {
        return hospitalRepository.findAll()
                .stream()
                .filter(this::isVisibleMarketplaceCenter)
                .map(this::enrichHospital)
                .toList();
    }

    @Override
    public List<Hospital> searchHospitals(String keyword) {

        String[] filters = keyword == null ? new String[] { "", "", "" } : keyword.split("\\|", -1);
        String name = filters.length > 0 ? filters[0] : "";
        String city = filters.length > 1 ? filters[1] : "";
        String specialist = filters.length > 2 ? filters[2] : "";

        return hospitalRepository.searchMarketplace(name, city, specialist)
                .stream()
                .filter(this::isVisibleMarketplaceCenter)
                .map(this::enrichHospital)
                .toList();
    }

    @Override
    public Hospital getHospitalById(Long id) {

        return enrichHospital(hospitalRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Hospital not found")));
    }

    @Override
    public Hospital updateHospital(Long id, HospitalRequest request) {

        enforceHospitalManagerAccess(id);

        Hospital hospital = hospitalRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Hospital not found"));

        applyHospitalRequest(hospital, request);

        return enrichHospital(hospitalRepository.save(hospital));
    }

    @Override
    public List<Hospital> getNearbyHospitals(Double latitude, Double longitude, Double radiusKm) {
        double allowedRadiusKm = radiusKm == null || radiusKm <= 0 ? 15.0 : radiusKm;

        return hospitalRepository.findAll()
                .stream()
                .filter(this::isVisibleMarketplaceCenter)
                .filter(hospital -> hospital.getLatitude() != null && hospital.getLongitude() != null)
                .filter(hospital -> distanceKm(latitude, longitude, hospital.getLatitude(), hospital.getLongitude()) <= allowedRadiusKm)
                .sorted((left, right) -> Double.compare(
                        distanceKm(latitude, longitude, left.getLatitude(), left.getLongitude()),
                        distanceKm(latitude, longitude, right.getLatitude(), right.getLongitude())
                ))
                .map(this::enrichHospital)
                .collect(Collectors.toList());
    }

    @Override
    public Page<Hospital> getAllHospitalsPaged(int page, int size) {
        List<Hospital> hospitals = hospitalRepository.findAll()
                .stream()
                .filter(this::isVisibleMarketplaceCenter)
                .toList();

        return pageHospitals(hospitals, page, size);
    }

    @Override
    public Page<Hospital> searchHospitalsPaged(String keyword, int page, int size) {
        String[] filters = keyword == null ? new String[] { "", "", "" } : keyword.split("\\|", -1);
        String name = filters.length > 0 ? filters[0] : "";
        String city = filters.length > 1 ? filters[1] : "";
        String specialist = filters.length > 2 ? filters[2] : "";
        List<Hospital> hospitals = hospitalRepository.searchMarketplace(name, city, specialist)
                .stream()
                .filter(this::isVisibleMarketplaceCenter)
                .toList();

        return pageHospitals(hospitals, page, size);
    }

    private Page<Hospital> pageHospitals(List<Hospital> hospitals, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.max(size, 1);
        int start = Math.min(safePage * safeSize, hospitals.size());
        int end = Math.min(start + safeSize, hospitals.size());
        List<Hospital> enriched = hospitals.subList(start, end)
                .stream()
                .map(this::enrichHospital)
                .toList();

        return new PageImpl<>(enriched, PageRequest.of(safePage, safeSize), hospitals.size());
    }

    private Hospital enrichHospital(Hospital hospital) {
        hospital.setAvailableDoctorsCount(doctorRepository.findByHospitalIdAndApprovalStatus(hospital.getId(), DoctorApprovalStatus.APPROVED).stream().count());
        return hospital;
    }

    private void applyHospitalRequest(Hospital hospital, HospitalRequest request) {
        hospital.setHospitalName(request.getHospitalName());
        hospital.setLocation(request.getLocation());
        hospital.setAddress(request.getAddress());
        hospital.setImageUrl(request.getImageUrl());
        hospital.setCenterType(request.getCenterType());
        hospital.setSpecialties(request.getSpecialties());
        hospital.setServices(request.getServices());
        hospital.setPhone(request.getPhone());
        hospital.setEmergencyContact(request.getEmergencyContact());
        hospital.setEmail(request.getEmail());
        hospital.setState(request.getState());
        hospital.setOperatingHours(request.getOperatingHours());
        hospital.setLatitude(request.getLatitude());
        hospital.setLongitude(request.getLongitude());
        hospital.setEmergencyBeds(request.getEmergencyBeds());
        hospital.setAmbulanceAvailable(request.getAmbulanceAvailable());
        hospital.setBloodBankAvailable(request.getBloodBankAvailable());
        hospital.setIcuAvailable(request.getIcuAvailable());
        hospital.setTwentyFourSeven(request.getTwentyFourSeven());
        hospital.setOpenNow(request.getOpenNow());
        hospital.setBedAvailability(request.getBedAvailability());
        hospital.setReviewsCount(request.getReviewsCount());
        hospital.setPopularityScore(request.getPopularityScore());
        hospital.setShortDescription(request.getShortDescription());
        hospital.setBloodGroupsAvailable(request.getBloodGroupsAvailable());
        hospital.setGalleryImages(request.getGalleryImages());
        hospital.setRating(request.getRating());
        hospital.setTotalPatients(request.getTotalPatients());

        if (request.getTotalPatients() != null) {
            if (request.getTotalPatients() <= 20) {
                hospital.setCrowdStatus("LOW");
            } else if (request.getTotalPatients() <= 50) {
                hospital.setCrowdStatus("MEDIUM");
            } else {
                hospital.setCrowdStatus("HIGH");
            }
        }
    }

    private void enforceHospitalManagerAccess(Long requestedHospitalId) {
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
                && requestedHospitalId != null
                && requestedHospitalId.equals(currentUser.getHospitalId())) {
            return;
        }

        throw new RuntimeException("Access denied for this hospital profile");
    }

    private boolean isVisibleMarketplaceCenter(Hospital hospital) {
        if (hospital.getHospitalName() == null) {
            return true;
        }

        return !LEGACY_SEED_CENTER_NAMES.contains(hospital.getHospitalName().toLowerCase());
    }

    private double distanceKm(double lat1, double lon1, double lat2, double lon2) {
        double earthRadiusKm = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);

        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);

        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return earthRadiusKm * c;
    }
}
