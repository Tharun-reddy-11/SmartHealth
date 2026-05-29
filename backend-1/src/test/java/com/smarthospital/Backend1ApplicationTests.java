package com.smarthospital;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.time.LocalDate;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import com.smarthospital.dto.AppointmentRequest;
import com.smarthospital.dto.DoctorRequest;
import com.smarthospital.dto.DoctorReviewRequest;
import com.smarthospital.entity.Department;
import com.smarthospital.entity.Doctor;
import com.smarthospital.entity.Hospital;
import com.smarthospital.entity.User;
import com.smarthospital.enums.DoctorApprovalStatus;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.DepartmentRepository;
import com.smarthospital.repository.UserRepository;
import com.smarthospital.service.AppointmentService;
import com.smarthospital.service.DoctorService;
import com.smarthospital.service.HospitalService;

@SpringBootTest
@Transactional
class Backend1ApplicationTests {

	private static final Set<String> EXPECTED_VISIBLE_SEED_CENTERS = Set.of(
			"Apollo Hospitals Chennai",
			"AIIMS Delhi Care Desk",
			"Narayana Health Bengaluru",
			"Vijaya Diagnostics Hyderabad",
			"Red Cross Blood Center Delhi",
			"Tata Memorial Cancer Centre Mumbai",
			"Ruby Hall Clinic Pune",
			"AMRI Hospitals Kolkata",
			"Aster Medcity Kochi",
			"Zydus Hospitals Ahmedabad",
			"Fortis Escorts Jaipur",
			"Medanta Lucknow",
			"PGIMER Chandigarh Desk",
			"Apollo Diagnostics Bhubaneswar",
			"HealthCity Guwahati",
			"Choithram Hospital Indore",
			"MedPlus Pharmacy Mumbai",
			"SafeLife Ambulance Network Delhi",
			"Patna Blood & Diagnostics",
			"Kovai Medical Center Coimbatore"
	);

	@Autowired
	private HospitalService hospitalService;

	@Autowired
	private DoctorService doctorService;

	@Autowired
	private AppointmentService appointmentService;

	@Autowired
	private DepartmentRepository departmentRepository;

	@Autowired
	private UserRepository userRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void marketplaceSeedCatalogShowsTwentyIndiaWideCarePartners() {
		Map<String, Hospital> centersByName = hospitalService.getAllHospitals()
				.stream()
				.collect(Collectors.toMap(Hospital::getHospitalName, Function.identity(), (left, right) -> left));

		Set<String> visibleSeedNames = EXPECTED_VISIBLE_SEED_CENTERS.stream()
				.filter(centersByName::containsKey)
				.collect(Collectors.toSet());

		assertEquals(EXPECTED_VISIBLE_SEED_CENTERS, visibleSeedNames);
		assertEquals(20, visibleSeedNames.size());
		assertFalse(centersByName.containsKey("Apollo Smart Care"));
		assertFalse(centersByName.containsKey("Bhopal Memorial Care Desk"));
		assertFalse(centersByName.containsKey("Goa Medical College Desk"));

		Set<String> visibleSeedTypes = EXPECTED_VISIBLE_SEED_CENTERS.stream()
				.map(centersByName::get)
				.map(Hospital::getCenterType)
				.collect(Collectors.toSet());

		assertTrue(visibleSeedTypes.contains("HOSPITAL"));
		assertTrue(visibleSeedTypes.contains("DIAGNOSTIC_CENTER"));
		assertTrue(visibleSeedTypes.contains("BLOOD_CENTER"));
		assertTrue(visibleSeedTypes.contains("MEDICAL_STORE"));
		assertTrue(visibleSeedTypes.contains("AMBULANCE_NETWORK"));
	}

	@Test
	void hospitalSubmittedDoctorRequiresAdminApprovalBeforeBooking() {
		Hospital hospital = hospitalService.getAllHospitals().get(0);
		Department department = departmentRepository.findByHospitalId(hospital.getId()).get(0);

		DoctorRequest request = new DoctorRequest();
		request.setDoctorName("Dr. Approval Flow Test");
		request.setSpecialization("Cardiology");
		request.setQualification("MBBS, MD Cardiology");
		request.setExperience(9);
		request.setConsultationFee(700.0);
		request.setAvailableDays("Mon-Sat");
		request.setAvailableTime("10:00 AM - 02:00 PM");
		request.setImageUrl("https://example.com/doctor.jpg");
		request.setCertificateUrl("https://example.com/certificate.pdf");
		request.setCertificateDetails("Tamil Nadu Medical Council REG-TEST-2026");
		request.setHospitalId(hospital.getId());
		request.setDepartmentId(department.getId());

		Doctor pendingDoctor = doctorService.addDoctor(request);

		assertEquals(DoctorApprovalStatus.PENDING, pendingDoctor.getApprovalStatus());
		assertFalse(doctorService.getDoctorsByHospital(hospital.getId())
				.stream()
				.anyMatch(doctor -> doctor.getId().equals(pendingDoctor.getId())));

		User patient = userRepository.save(User.builder()
				.name("Approval Test Patient")
				.email("approval-test-patient@smarthhealth.local")
				.password("test")
				.phone("9000000000")
				.role(Role.ROLE_USER)
				.build());

		AppointmentRequest appointmentRequest = new AppointmentRequest();
		appointmentRequest.setPatientId(patient.getId());
		appointmentRequest.setDoctorId(pendingDoctor.getId());
		appointmentRequest.setAppointmentDate(LocalDate.now().plusDays(1).toString());
		appointmentRequest.setSlotTime("10:00 AM");
		appointmentRequest.setFirstVisit(true);
		appointmentRequest.setSymptoms("Fever");
		appointmentRequest.setPriorityLevel("NORMAL");

		assertThrows(RuntimeException.class, () -> appointmentService.bookAppointment(appointmentRequest));

		doctorService.reviewDoctor(pendingDoctor.getId(), new DoctorReviewRequest("APPROVED", "Certificate verified"));

		assertTrue(doctorService.getDoctorsByHospital(hospital.getId())
				.stream()
				.anyMatch(doctor -> doctor.getId().equals(pendingDoctor.getId())));
	}
}
