package com.smarthospital.config;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.smarthospital.entity.Appointment;
import com.smarthospital.entity.Department;
import com.smarthospital.entity.Doctor;
import com.smarthospital.entity.FamilyMember;
import com.smarthospital.entity.Hospital;
import com.smarthospital.entity.MedicalRecord;
import com.smarthospital.entity.Pregnancy;
import com.smarthospital.entity.Prescription;
import com.smarthospital.entity.User;
import com.smarthospital.enums.AppointmentStatus;
import com.smarthospital.enums.DoctorApprovalStatus;
import com.smarthospital.enums.Role;
import com.smarthospital.repository.AppointmentRepository;
import com.smarthospital.repository.DepartmentRepository;
import com.smarthospital.repository.DoctorRepository;
import com.smarthospital.repository.FamilyMemberRepository;
import com.smarthospital.repository.HospitalRepository;
import com.smarthospital.repository.MedicalRecordRepository;
import com.smarthospital.repository.PregnancyRepository;
import com.smarthospital.repository.PrescriptionRepository;
import com.smarthospital.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final HospitalRepository hospitalRepository;
    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final FamilyMemberRepository familyMemberRepository;
    private final PregnancyRepository pregnancyRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) {

        normalizeRoleColumn();
        purgeDemoPatientData();
        purgeSeededAccessAccounts();

        ensureStarterCatalog();
        ensureMarketplaceCatalog();
        ensureHospitalPartnerAccounts();

        if (hospitalRepository.count() == 0) {
            hospitalRepository.saveAll(List.of(
                    Hospital.builder()
                            .hospitalName("Apollo Smart Care")
                            .location("Hyderabad")
                            .address("Jubilee Hills, Hyderabad")
                            .imageUrl("https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80")
                            .rating(4.8)
                            .totalPatients(18)
                            .crowdStatus("LOW")
                            .build(),
                    Hospital.builder()
                            .hospitalName("Care City Hospital")
                            .location("Vijayawada")
                            .address("MG Road, Vijayawada")
                            .imageUrl("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80")
                            .rating(4.6)
                            .totalPatients(43)
                            .crowdStatus("MEDIUM")
                            .build(),
                    Hospital.builder()
                            .hospitalName("Motherhood Plus Clinic")
                            .location("Guntur")
                            .address("Lakshmipuram, Guntur")
                            .imageUrl("https://images.unsplash.com/photo-1551190822-a9333d879b1f?auto=format&fit=crop&w=1200&q=80")
                            .rating(4.7)
                            .totalPatients(61)
                            .crowdStatus("HIGH")
                            .build()
            ));
        }

        List<Hospital> hospitals = hospitalRepository.findAll();

        if (departmentRepository.count() == 0 && !hospitals.isEmpty()) {
            Hospital primary = hospitals.get(0);
            Hospital secondary = hospitals.size() > 1 ? hospitals.get(1) : primary;
            Hospital motherCare = hospitals.size() > 2 ? hospitals.get(2) : primary;

            departmentRepository.saveAll(List.of(
                    Department.builder().departmentName("Cardiology").hospital(primary).build(),
                    Department.builder().departmentName("Neurology").hospital(primary).build(),
                    Department.builder().departmentName("Dentistry").hospital(secondary).build(),
                    Department.builder().departmentName("Orthopedics").hospital(secondary).build(),
                    Department.builder().departmentName("Gynecology").hospital(motherCare).build(),
                    Department.builder().departmentName("Pediatrics").hospital(motherCare).build()
            ));
        }

        List<Department> departments = departmentRepository.findAll();

        if (doctorRepository.count() == 0 && !hospitals.isEmpty() && !departments.isEmpty()) {
            doctorRepository.saveAll(List.of(
                    doctor("Dr. Kavya Reddy", "Cardiology", "MD, DM Cardiology", 12, 650.0, "Mon-Sat", "09:00 AM - 01:00 PM", hospitals.get(0), departments.get(0), "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80"),
                    doctor("Dr. Arjun Varma", "Neurology", "DM Neurology", 10, 750.0, "Mon-Fri", "02:00 PM - 06:00 PM", hospitals.get(0), departments.size() > 1 ? departments.get(1) : departments.get(0), "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=80"),
                    doctor("Dr. Meera Shah", "Dentistry", "MDS Dental Surgery", 8, 450.0, "Tue-Sun", "10:00 AM - 04:00 PM", hospitals.size() > 1 ? hospitals.get(1) : hospitals.get(0), departments.size() > 2 ? departments.get(2) : departments.get(0), "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=80"),
                    doctor("Dr. Nisha Anand", "Gynecology", "MS Obstetrics and Gynecology", 14, 700.0, "Mon-Sat", "11:00 AM - 05:00 PM", hospitals.size() > 2 ? hospitals.get(2) : hospitals.get(0), departments.size() > 4 ? departments.get(4) : departments.get(0), "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=900&q=80")
            ));
        }

        purgeDemoPatientData();
    }

    private void normalizeRoleColumn() {

        try {
            jdbcTemplate.execute("ALTER TABLE users MODIFY role VARCHAR(30)");
        } catch (Exception ignored) {
            // Fresh schemas and non-MySQL databases may not need this compatibility migration.
        }
    }

    private void purgeDemoPatientData() {

        try {
            List<Long> demoPatientIds = new ArrayList<>(jdbcTemplate.queryForList(
                    """
                            SELECT id FROM users
                            WHERE role = 'ROLE_USER'
                            AND (
                                LOWER(email) IN ('patient@smarthealth.com', 'demo.patient@smarthealth.com')
                                OR LOWER(name) LIKE 'demo%'
                                OR phone = '9876543210'
                            )
                            """,
                    Long.class
            ));

            for (Long patientId : demoPatientIds) {
                jdbcTemplate.update("DELETE FROM care_requests WHERE patient_id = ?", patientId);
                jdbcTemplate.update("DELETE FROM prescriptions WHERE patient_id = ?", patientId);
                jdbcTemplate.update("DELETE FROM medical_records WHERE patient_id = ?", patientId);
                jdbcTemplate.update("DELETE FROM appointments WHERE patient_id = ?", patientId);
                jdbcTemplate.update("DELETE FROM family_members WHERE guardian_id = ?", patientId);
                jdbcTemplate.update("DELETE FROM pregnancies WHERE mother_id = ?", patientId);
                jdbcTemplate.update("DELETE FROM users WHERE id = ?", patientId);
            }
        } catch (Exception ignored) {
            // Some fresh schemas may not have every patient-related table yet.
        }
    }

    private void purgeSeededAccessAccounts() {

        try {
            jdbcTemplate.update(
                    """
                            DELETE FROM users
                            WHERE LOWER(email) IN (
                                'hospital@smarthealth.com',
                                'doctor@smarthealth.com',
                                'admin@smarthealth.com'
                            )
                            """
            );
        } catch (Exception ignored) {
            // Fresh schemas may not have a users table yet.
        }
    }

    private void ensureStarterCatalog() {

        Hospital apollo = ensureHospital(
                "Apollo Smart Care",
                "Hyderabad",
                "Jubilee Hills, Hyderabad",
                "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80",
                4.8,
                18,
                "LOW"
        );

        Hospital careCity = ensureHospital(
                "Care City Hospital",
                "Vijayawada",
                "MG Road, Vijayawada",
                "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80",
                4.6,
                43,
                "MEDIUM"
        );

        Hospital motherhood = ensureHospital(
                "Motherhood Plus Clinic",
                "Guntur",
                "Lakshmipuram, Guntur",
                "https://images.unsplash.com/photo-1551190822-a9333d879b1f?auto=format&fit=crop&w=1200&q=80",
                4.7,
                61,
                "HIGH"
        );

        Department cardiology = ensureDepartment("Cardiology", apollo);
        Department neurology = ensureDepartment("Neurology", apollo);
        Department dentistry = ensureDepartment("Dentistry", careCity);
        ensureDepartment("Orthopedics", careCity);
        Department gynecology = ensureDepartment("Gynecology", motherhood);
        ensureDepartment("Pediatrics", motherhood);

        ensureDoctor("Dr. Kavya Reddy", "Cardiology", "MD, DM Cardiology", 12, 650.0, "Mon-Sat", "09:00 AM - 01:00 PM", apollo, cardiology, "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80");
        ensureDoctor("Dr. Arjun Varma", "Neurology", "DM Neurology", 10, 750.0, "Mon-Fri", "02:00 PM - 06:00 PM", apollo, neurology, "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=80");
        ensureDoctor("Dr. Meera Shah", "Dentistry", "MDS Dental Surgery", 8, 450.0, "Tue-Sun", "10:00 AM - 04:00 PM", careCity, dentistry, "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=80");
        ensureDoctor("Dr. Nisha Anand", "Gynecology", "MS Obstetrics and Gynecology", 14, 700.0, "Mon-Sat", "11:00 AM - 05:00 PM", motherhood, gynecology, "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=900&q=80");
    }

    private void ensureMarketplaceCatalog() {

        String[][] centers = {
                {"Apollo Hospitals Chennai", "Chennai", "Greams Road, Chennai", "HOSPITAL", "Cardiology, Oncology, Neurology, Emergency ICU", "Advanced OP booking, emergency beds, surgery and critical care", "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80", "4.8", "42", "MEDIUM", "13.0635", "80.2513", "35", "true", "true", "044-28293333", "24/7"},
                {"AIIMS Delhi Care Desk", "New Delhi", "Ansari Nagar, New Delhi", "HOSPITAL", "General Medicine, Pediatrics, Surgery, Emergency Medicine", "OP triage, specialty referrals, emergency coordination", "https://commons.wikimedia.org/wiki/Special:FilePath/AIIMS%20DELHI%20Building.jpg?width=1200", "4.9", "65", "HIGH", "28.5672", "77.2100", "48", "true", "true", "011-26588500", "24/7"},
                {"Narayana Health Bengaluru", "Bengaluru", "Bommasandra, Bengaluru", "HOSPITAL", "Cardiology, Cardiac Surgery, Oncology, Nephrology", "Cardiac OP, ICU, surgery planning, emergency care", "https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&w=1200&q=80", "4.7", "39", "MEDIUM", "12.8178", "77.6974", "30", "true", "true", "080-71222222", "24/7"},
                {"Vijaya Diagnostics Hyderabad", "Hyderabad", "Himayatnagar, Hyderabad", "DIAGNOSTIC_CENTER", "Blood Test, MRI, CT Scan, Ultrasound, Pregnancy Scan", "Lab reports, scan booking, home sample collection", "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80", "4.7", "19", "LOW", "17.4021", "78.4840", "0", "false", "true", "040-44445555", "06:00 AM - 10:00 PM"},
                {"Red Cross Blood Center Delhi", "New Delhi", "Connaught Place, New Delhi", "BLOOD_CENTER", "O+, A+, B+, AB+, Platelets, Plasma, Rare Blood Groups", "Blood request, donation slots, emergency matching", "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=80", "4.8", "13", "LOW", "28.6315", "77.2167", "0", "false", "true", "011-23716441", "24/7"},
                {"Tata Memorial Cancer Centre Mumbai", "Mumbai", "Parel, Mumbai", "HOSPITAL", "Oncology, Chemotherapy, Radiation Therapy, Surgical Oncology", "Cancer OP, treatment planning, reports, and oncology emergency coordination", "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80", "4.8", "44", "MEDIUM", "19.0048", "72.8436", "28", "true", "true", "022-24177000", "24/7"},
                {"Ruby Hall Clinic Pune", "Pune", "Sassoon Road, Pune", "HOSPITAL", "Cardiology, Neurology, Orthopedics, ICU", "Multi-speciality OP, emergency beds, ICU, and surgery coordination", "https://images.unsplash.com/photo-1519494080410-f9aa8f52f1e9?auto=format&fit=crop&w=1200&q=80", "4.6", "37", "MEDIUM", "18.5334", "73.8773", "22", "true", "true", "020-66455100", "24/7"},
                {"AMRI Hospitals Kolkata", "Kolkata", "Dhakuria, Kolkata", "HOSPITAL", "Pulmonology, General Medicine, Critical Care, Pediatrics", "OP booking, emergency care, and diagnostic follow-up", "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80", "4.5", "33", "MEDIUM", "22.5078", "88.3668", "20", "true", "true", "033-66800000", "24/7"},
                {"Aster Medcity Kochi", "Kochi", "Cheranalloor, Kochi", "HOSPITAL", "Cardiology, Transplant Care, Gastroenterology, Emergency Medicine", "Speciality OP, transplant follow-up, ICU, and emergency intake", "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1200&q=80", "4.7", "29", "MEDIUM", "10.0558", "76.2766", "24", "true", "true", "0484-6699999", "24/7"},
                {"Zydus Hospitals Ahmedabad", "Ahmedabad", "Thaltej, Ahmedabad", "HOSPITAL", "Cardiology, Oncology, Nephrology, Emergency ICU", "OP slots, emergency beds, and speciality treatment planning", "https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&w=1200&q=80", "4.6", "35", "MEDIUM", "23.0498", "72.5164", "26", "true", "true", "079-66190201", "24/7"},
                {"Fortis Escorts Jaipur", "Jaipur", "Malviya Nagar, Jaipur", "HOSPITAL", "Cardiology, Orthopedics, Neurology, Emergency Medicine", "OP booking, cardiac emergency, surgery coordination, and reports", "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1200&q=80", "4.6", "31", "MEDIUM", "26.8548", "75.8061", "18", "true", "true", "0141-2547000", "24/7"},
                {"Medanta Lucknow", "Lucknow", "Amar Shaheed Path, Lucknow", "HOSPITAL", "Cardiology, Oncology, Gastroenterology, Critical Care", "OP, ICU, emergency care, bills, and patient reports", "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80", "4.7", "41", "MEDIUM", "26.7887", "81.0086", "32", "true", "true", "0522-4505050", "24/7"},
                {"PGIMER Chandigarh Desk", "Chandigarh", "Sector 12, Chandigarh", "HOSPITAL", "General Medicine, Surgery, Pediatrics, Emergency Medicine", "Speciality referrals, OP triage, emergency coordination, and reports", "https://images.unsplash.com/photo-1519494080410-f9aa8f52f1e9?auto=format&fit=crop&w=1200&q=80", "4.8", "52", "HIGH", "30.7646", "76.7754", "38", "true", "true", "0172-2756565", "24/7"},
                {"Apollo Diagnostics Bhubaneswar", "Bhubaneswar", "Jayadev Vihar, Bhubaneswar", "DIAGNOSTIC_CENTER", "Blood Test, MRI, CT Scan, Ultrasound, ECG", "Diagnostics booking, home sample collection, scan slots, and digital reports", "https://images.unsplash.com/photo-1581093458791-9d15482442f6?auto=format&fit=crop&w=1200&q=80", "4.5", "16", "LOW", "20.2961", "85.8245", "0", "false", "true", "0674-2391200", "06:30 AM - 10:00 PM"},
                {"HealthCity Guwahati", "Guwahati", "Dispur, Guwahati", "HOSPITAL", "General Medicine, Pediatrics, Trauma, ICU", "OP booking, emergency intake, ambulance handoff, and follow-up reports", "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80", "4.4", "27", "MEDIUM", "26.1433", "91.7898", "16", "true", "true", "0361-7105000", "24/7"},
                {"Choithram Hospital Indore", "Indore", "Manik Bagh Road, Indore", "HOSPITAL", "Nephrology, Cardiology, Critical Care, General Surgery", "OP slots, ICU care, surgery planning, and reports", "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80", "4.5", "30", "MEDIUM", "22.7136", "75.8577", "20", "true", "true", "0731-2362491", "24/7"},
                {"MedPlus Pharmacy Mumbai", "Mumbai", "Andheri East, Mumbai", "MEDICAL_STORE", "Prescription Medicines, Cardiac Drugs, Diabetes Care, Pregnancy Supplements", "Medicine availability, prescription refill, emergency pharmacy support, and digital bill upload", "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1200&q=80", "4.5", "11", "LOW", "19.1136", "72.8697", "0", "false", "true", "022-40044555", "24/7"},
                {"SafeLife Ambulance Network Delhi", "New Delhi", "Central Dispatch, New Delhi", "AMBULANCE_NETWORK", "ALS Ambulance, BLS Ambulance, Oxygen Support, ICU Transport", "Emergency pickup, hospital transfer, bed coordination, and live ambulance handoff", "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=1200&q=80", "4.7", "9", "LOW", "28.6139", "77.2090", "0", "true", "true", "108", "24/7"},
                {"Patna Blood & Diagnostics", "Patna", "Kankarbagh, Patna", "BLOOD_CENTER", "O+, A+, B+, AB+, Platelets, Plasma, CBC, Dengue Test", "Blood matching, donation slots, emergency units, and lab reports", "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=80", "4.5", "12", "LOW", "25.5941", "85.1376", "0", "false", "true", "0612-2367766", "24/7"},
                {"Kovai Medical Center Coimbatore", "Coimbatore", "Avinashi Road, Coimbatore", "HOSPITAL", "Cardiology, Neurology, Orthopedics, ICU", "OP booking, emergency beds, specialist care, bills, and reports", "https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&w=1200&q=80", "4.6", "34", "MEDIUM", "11.0168", "76.9558", "24", "true", "true", "0422-4323800", "24/7"},
                {"Rainbow Children Care", "Hyderabad", "Banjara Hills, Hyderabad", "HOSPITAL", "Pediatrics, Neonatology, Child ICU, Vaccination", "Children OP, NICU, emergency pediatrics", "https://images.unsplash.com/photo-1551190822-a9333d879b1f?auto=format&fit=crop&w=1200&q=80", "4.9", "14", "LOW", "17.4128", "78.4482", "18", "true", "true", "040-44001234", "24/7"},
                {"Omega Cancer Institute", "Hyderabad", "Gachibowli, Hyderabad", "HOSPITAL", "Oncology, Radiation Therapy, Surgical Oncology", "Cancer OP, chemotherapy, radiation care", "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80", "4.8", "36", "MEDIUM", "17.4435", "78.3772", "22", "true", "true", "040-44009876", "24/7"},
                {"Fernandez Women Care", "Hyderabad", "Bogulkunta, Hyderabad", "HOSPITAL", "Pregnancy, Gynecology, Fertility, High-risk pregnancy", "Pregnancy OP, delivery care, scans", "https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=1200&q=80", "4.9", "28", "MEDIUM", "17.3898", "78.4799", "14", "true", "true", "040-44556677", "24/7"},
                {"Yashoda Heart & Neuro", "Secunderabad", "Alexander Road, Secunderabad", "HOSPITAL", "Cardiology, Neurology, Stroke Care, ICU", "Heart OP, neuro OP, emergency ICU", "https://images.unsplash.com/photo-1519494080410-f9aa8f52f1e9?auto=format&fit=crop&w=1200&q=80", "4.7", "52", "HIGH", "17.4399", "78.4983", "32", "true", "true", "040-45678901", "24/7"},
                {"KIMS Multi Specialty", "Hyderabad", "Kondapur, Hyderabad", "HOSPITAL", "Orthopedics, Cardiology, General Medicine, Surgery", "OP booking, emergency beds, surgery care", "https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&w=1200&q=80", "4.6", "47", "MEDIUM", "17.4642", "78.3657", "26", "true", "true", "040-44112233", "24/7"},
                {"AIG Digestive Care", "Hyderabad", "Gachibowli, Hyderabad", "HOSPITAL", "Gastroenterology, Liver Care, Endoscopy", "GI OP, endoscopy, liver clinic", "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1200&q=80", "4.8", "23", "MEDIUM", "17.4474", "78.3549", "12", "true", "true", "040-44998877", "08:00 AM - 08:00 PM"},
                {"LV Prasad Eye Care", "Hyderabad", "Banjara Hills, Hyderabad", "MEDICAL_CENTER", "Ophthalmology, Retina, Cataract, Pediatric Eye Care", "Eye OP, surgeries, optical support", "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1200&q=80", "4.9", "31", "MEDIUM", "17.4177", "78.4346", "4", "false", "true", "040-44550011", "08:00 AM - 06:00 PM"},
                {"Vijaya Diagnostics Hub", "Hyderabad", "Himayatnagar, Hyderabad", "DIAGNOSTIC_CENTER", "Blood Test, MRI, CT Scan, Ultrasound, Pregnancy Scan", "Lab reports, scan booking, home sample", "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80", "4.7", "19", "LOW", "17.4021", "78.4840", "0", "false", "true", "040-44445555", "06:00 AM - 10:00 PM"},
                {"Apollo Diagnostics", "Vijayawada", "Benz Circle, Vijayawada", "DIAGNOSTIC_CENTER", "Blood Test, Thyroid, Diabetes, ECG, X-Ray", "Diagnostics booking and reports", "https://images.unsplash.com/photo-1581093458791-9d15482442f6?auto=format&fit=crop&w=1200&q=80", "4.5", "12", "LOW", "16.5062", "80.6480", "0", "false", "true", "0866-2456789", "06:30 AM - 09:00 PM"},
                {"Red Cross Blood Center", "Hyderabad", "Vidyanagar, Hyderabad", "BLOOD_CENTER", "O+, A+, B+, AB+, Platelets, Plasma", "Blood request, donation slots, emergency matching", "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=80", "4.8", "9", "LOW", "17.4073", "78.5014", "0", "false", "true", "040-27633087", "24/7"},
                {"LifeShare Blood Bank", "Vijayawada", "Governorpet, Vijayawada", "BLOOD_CENTER", "Blood Donation, Platelets, Emergency Blood", "Donor matching and requests", "https://images.unsplash.com/photo-1581595220892-b0739db3ba8c?auto=format&fit=crop&w=1200&q=80", "4.6", "17", "LOW", "16.5151", "80.6329", "0", "false", "true", "0866-2223344", "24/7"},
                {"Apollo Pharmacy Plus", "Hyderabad", "Madhapur, Hyderabad", "MEDICAL_STORE", "BP Medicines, Diabetes, Pregnancy Supplements, Antibiotics", "Prescription refill and medicine support", "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1200&q=80", "4.5", "8", "LOW", "17.4483", "78.3915", "0", "false", "true", "040-66778899", "08:00 AM - 11:00 PM"},
                {"MedPlus Care Store", "Guntur", "Lakshmipuram, Guntur", "MEDICAL_STORE", "General Medicines, Vaccines, Baby Care, Elderly Care", "Medicine pickup and availability", "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=1200&q=80", "4.4", "11", "LOW", "16.3067", "80.4365", "0", "false", "true", "0863-2233445", "08:00 AM - 10:30 PM"},
                {"Manipal Emergency Care", "Vijayawada", "Tadepalli, Vijayawada", "HOSPITAL", "Emergency Medicine, Trauma, ICU, Critical Care", "Emergency beds, ambulance handoff, trauma OP", "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1200&q=80", "4.7", "55", "HIGH", "16.4821", "80.6105", "38", "true", "true", "0866-4411223", "24/7"},
                {"Sunrise Maternity Center", "Guntur", "Brodipet, Guntur", "HOSPITAL", "Pregnancy, Gynecology, Fertility, Neonatal Care", "Pregnancy checkups, delivery, scans", "https://images.unsplash.com/photo-1551601651-bc60f254d532?auto=format&fit=crop&w=1200&q=80", "4.6", "24", "MEDIUM", "16.3090", "80.4361", "10", "true", "true", "0863-2345678", "24/7"},
                {"Little Stars Pediatrics", "Visakhapatnam", "MVP Colony, Vizag", "HOSPITAL", "Pediatrics, Vaccination, Child Allergy, Nutrition", "Child OP, vaccination, emergency fever care", "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1200&q=80", "4.7", "18", "LOW", "17.7357", "83.3365", "9", "true", "true", "0891-2556677", "08:00 AM - 09:00 PM"},
                {"Vizag Cancer Centre", "Visakhapatnam", "Health City, Vizag", "HOSPITAL", "Oncology, PET CT, Chemotherapy, Cancer Surgery", "Cancer OP and treatment planning", "https://images.unsplash.com/photo-1579684453423-f84349ef60b0?auto=format&fit=crop&w=1200&q=80", "4.6", "34", "MEDIUM", "17.7692", "83.2407", "18", "true", "true", "0891-2448899", "08:00 AM - 08:00 PM"},
                {"Prime Kidney Care", "Hyderabad", "Kukatpally, Hyderabad", "MEDICAL_CENTER", "Nephrology, Dialysis, Urology, Transplant Follow-up", "Dialysis booking, kidney OP", "https://images.unsplash.com/photo-1583912267550-d6c2ac84526e?auto=format&fit=crop&w=1200&q=80", "4.5", "21", "MEDIUM", "17.4948", "78.3996", "6", "true", "true", "040-22334466", "07:00 AM - 09:00 PM"},
                {"Metro Dental Studio", "Hyderabad", "KPHB, Hyderabad", "MEDICAL_CENTER", "Dentistry, Root Canal, Braces, Implants", "Dental OP and procedure booking", "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=80", "4.4", "13", "LOW", "17.4933", "78.3915", "0", "false", "true", "040-22667788", "09:00 AM - 08:00 PM"},
                {"SafeLife Ambulance Network", "Hyderabad", "Central dispatch, Hyderabad", "AMBULANCE_NETWORK", "ALS Ambulance, BLS Ambulance, Oxygen, ICU Transport", "Emergency pickup and hospital transfer", "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=1200&q=80", "4.7", "6", "LOW", "17.3850", "78.4867", "0", "true", "true", "108", "24/7"},
                {"Tesla MRI Diagnostics", "Hyderabad", "Ameerpet, Hyderabad", "DIAGNOSTIC_CENTER", "MRI, CT Scan, X-Ray, Ultrasound, ECG", "Scan booking and digital reports", "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80", "4.6", "20", "LOW", "17.4375", "78.4482", "0", "false", "true", "040-27665544", "07:00 AM - 10:00 PM"},
                {"Mother & Baby Clinic", "Vijayawada", "Moghalrajpuram, Vijayawada", "MEDICAL_CENTER", "Pregnancy, Lactation, Fertility, Pediatric Follow-up", "Pregnancy and baby care OP", "https://images.unsplash.com/photo-1517120026326-d87759a7b63b?auto=format&fit=crop&w=1200&q=80", "4.6", "16", "LOW", "16.5168", "80.6430", "4", "false", "true", "0866-2558811", "09:00 AM - 08:00 PM"},
                {"HealthFirst General Hospital", "Warangal", "Hanamkonda, Warangal", "HOSPITAL", "General Medicine, Fever Clinic, Pulmonology, Diabetes", "General OP and emergency care", "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1200&q=80", "4.3", "39", "MEDIUM", "18.0072", "79.5583", "20", "true", "true", "0870-2451122", "24/7"},
                {"City Bone & Joint", "Tirupati", "AIR Bypass Road, Tirupati", "MEDICAL_CENTER", "Orthopedics, Sports Injury, Physiotherapy, Joint Replacement", "Bone OP and physiotherapy booking", "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80", "4.5", "22", "MEDIUM", "13.6288", "79.4192", "5", "true", "true", "0877-2233445", "08:00 AM - 09:00 PM"},
                {"Sri Sai Blood Bank", "Tirupati", "Renigunta Road, Tirupati", "BLOOD_CENTER", "Blood Donation, Platelets, Plasma, Rare Blood Groups", "Donation slots and emergency requests", "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=80", "4.5", "10", "LOW", "13.6304", "79.4190", "0", "false", "true", "0877-2244668", "24/7"},
                {"QuickMeds 24x7", "Visakhapatnam", "Dwaraka Nagar, Vizag", "MEDICAL_STORE", "Emergency Medicines, Cardiac Drugs, Insulin, Pregnancy Care", "Medicine availability and refill reminders", "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=1200&q=80", "4.3", "15", "LOW", "17.7231", "83.3078", "0", "false", "true", "0891-2765432", "24/7"},
                {"Elite Path Labs", "Warangal", "Nakkalagutta, Warangal", "DIAGNOSTIC_CENTER", "Blood Test, Hormone Profile, Pregnancy Profile, Dengue Test", "Lab booking and online reports", "https://images.unsplash.com/photo-1581093458791-9d15482442f6?auto=format&fit=crop&w=1200&q=80", "4.4", "18", "LOW", "18.0001", "79.5882", "0", "false", "true", "0870-2459988", "06:30 AM - 09:30 PM"},
                {"Narayana Cardiac Care", "Hyderabad", "LB Nagar, Hyderabad", "HOSPITAL", "Cardiology, Cardiac Surgery, Heart Failure, ICU", "Heart OP and emergency cardiac care", "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1200&q=80", "4.6", "44", "MEDIUM", "17.3457", "78.5522", "24", "true", "true", "040-27778899", "24/7"},
                {"MindCare Neuro Clinic", "Hyderabad", "Begumpet, Hyderabad", "MEDICAL_CENTER", "Neurology, Psychiatry, Sleep Clinic, Migraine", "Neuro OP and mental health consults", "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1200&q=80", "4.5", "20", "LOW", "17.4432", "78.4667", "2", "false", "true", "040-23455678", "09:00 AM - 07:00 PM"},
                {"Complete Care Super Specialty", "Kurnool", "Nandyal Road, Kurnool", "HOSPITAL", "General Surgery, ICU, Emergency Medicine, Gynecology", "OP, emergency, inpatient care", "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80", "4.4", "49", "MEDIUM", "15.8281", "78.0373", "28", "true", "true", "08518-245678", "24/7"},
                {"Vision Plus Eye Hospital", "Vijayawada", "Mogalrajpuram, Vijayawada", "EYE_HOSPITAL", "Retina, Cataract, Pediatric Eye Care", "Eye surgery and consultation", "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1200&q=80", "4.7", "22", "LOW", "16.5145", "80.6384", "3", "false", "true", "0866-3001010", "08:00 AM - 08:00 PM"},
                {"SmileCraft Dental Hospital", "Visakhapatnam", "Asilmetta, Vizag", "DENTAL_HOSPITAL", "Orthodontics, Implants, Root Canal", "Dental OP and procedures", "https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1200&q=80", "4.6", "17", "LOW", "17.7238", "83.3140", "0", "false", "true", "0891-3002020", "09:00 AM - 09:00 PM"},
                {"OrthoCare Advanced Center", "Hyderabad", "Miyapur, Hyderabad", "ORTHOPEDIC_CENTER", "Orthopedics, Joint Replacement, Physiotherapy", "Bone and sports injury care", "https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=1200&q=80", "4.5", "29", "MEDIUM", "17.4962", "78.3564", "7", "true", "true", "040-3003030", "24/7"},
                {"Apollo Cardio Prime", "Warangal", "Kazipet, Warangal", "CARDIOLOGY_CENTER", "Cardiology, Heart Failure, Cardiac ICU", "Cardiac OP and emergency care", "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1200&q=80", "4.6", "31", "MEDIUM", "17.9821", "79.5801", "16", "true", "true", "0870-3004040", "24/7"},
                {"RescueLine Ambulance Grid", "Vijayawada", "Central Hub, Vijayawada", "AMBULANCE_SERVICE", "ALS Ambulance, BLS Ambulance, ICU Transfer", "Emergency transport dispatch", "https://images.unsplash.com/photo-1612531386530-97286d97c2d2?auto=format&fit=crop&w=1200&q=80", "4.5", "14", "LOW", "16.5066", "80.6483", "0", "true", "true", "108", "24/7"},
                {"Rapid Emergency Trauma Unit", "Hyderabad", "Somajiguda, Hyderabad", "EMERGENCY_CARE_CENTER", "Emergency Medicine, Trauma, ICU", "Critical emergency intake and stabilization", "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1200&q=80", "4.7", "41", "HIGH", "17.4239", "78.4565", "20", "true", "true", "040-3005050", "24/7"},
                {"KidsHope Child Hospital", "Tirupati", "MR Palli, Tirupati", "CHILDREN_HOSPITAL", "Pediatrics, Child ICU, Vaccination", "Child specialist hospital and emergency", "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1200&q=80", "4.7", "26", "MEDIUM", "13.6298", "79.4215", "12", "true", "true", "0877-3006060", "24/7"},
                {"ScanSure Imaging Center", "Kurnool", "Collector Office Road, Kurnool", "DIAGNOSTIC_CENTER", "MRI, CT, Ultrasound, Digital X-Ray", "Advanced scan services and reports", "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=1200&q=80", "4.5", "18", "LOW", "15.8301", "78.0404", "0", "false", "true", "08518-3007070", "06:00 AM - 10:00 PM"},
                {"LifeFlow Blood Services", "Kurnool", "Old Bus Stand Road, Kurnool", "BLOOD_CENTER", "Blood Units, Platelets, Plasma", "Emergency blood and donation support", "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=1200&q=80", "4.6", "15", "LOW", "15.8322", "78.0388", "0", "false", "true", "08518-3008080", "24/7"},
                {"MediTrust Family Clinic", "Warangal", "Hanamkonda Main Road, Warangal", "CLINIC", "General Medicine, Diabetes, Fever Care", "Family clinic OP and follow-up", "https://images.unsplash.com/photo-1504813184591-01572f98c85f?auto=format&fit=crop&w=1200&q=80", "4.4", "19", "LOW", "18.0058", "79.5510", "2", "false", "true", "0870-3009090", "08:00 AM - 09:00 PM"}
        };

        String[] doctorNames = {
                "Dr. Aadhya Rao", "Dr. Vihaan Kumar", "Dr. Saanvi Mehta", "Dr. Reyansh Reddy",
                "Dr. Ira Sharma", "Dr. Karthik Nair", "Dr. Anika Verma", "Dr. Dhruv Joshi",
                "Dr. Tanvi Iyer", "Dr. Aditya Menon", "Dr. Rhea Kapoor", "Dr. Neel Varma"
        };

        String[] doctorImages = {
                "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=900&q=80",
                "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=900&q=80"
        };

        int doctorIndex = 0;

        int centerLimit = Math.min(20, centers.length);

        for (int centerOffset = 0; centerOffset < centerLimit; centerOffset++) {
            String[] center = centers[centerOffset];
            Hospital hospital = ensureCareCenter(center);

            if ("HOSPITAL".equals(center[3]) || "MEDICAL_CENTER".equals(center[3])) {
                String specialization = center[4].split(",")[0].trim();
                Department department = ensureDepartment(specialization, hospital);

                ensureDoctor(
                        doctorNames[doctorIndex % doctorNames.length] + " - " + hospital.getHospitalName(),
                        specialization,
                        "MBBS, MD - " + specialization,
                        6 + (doctorIndex % 16),
                        450.0 + (doctorIndex % 8) * 100,
                        "Mon-Sat",
                        "09:00 AM - 05:00 PM",
                        hospital,
                        department,
                        doctorImages[doctorIndex % doctorImages.length]
                );

                doctorIndex++;
            }
        }
    }

    private void ensureHospitalPartnerAccounts() {

        String[][] accounts = {
                {"Apollo Hospitals Chennai", "apollo.chennai@smarthealthpartner.in", "ApolloDesk@2026"},
                {"AIIMS Delhi Care Desk", "aiims.delhi@smarthealthpartner.in", "AiimsDesk@2026"},
                {"Narayana Health Bengaluru", "narayana.bengaluru@smarthealthpartner.in", "NarayanaDesk@2026"},
                {"Vijaya Diagnostics Hyderabad", "vijaya.diagnostics@smarthealthpartner.in", "VijayaDesk@2026"},
                {"Red Cross Blood Center Delhi", "redcross.delhi@smarthealthpartner.in", "RedCrossDesk@2026"}
        };

        for (String[] account : accounts) {
            hospitalRepository.findAll()
                    .stream()
                    .filter(hospital -> hospital.getHospitalName().equalsIgnoreCase(account[0]))
                    .findFirst()
                    .ifPresent(hospital -> ensureHospitalPartnerAccount(hospital, account[1], account[2]));
        }
    }

    private void ensureHospitalPartnerAccount(
            Hospital hospital,
            String email,
            String password
    ) {

        User user = userRepository.findByEmail(email)
                .orElseGet(() -> User.builder()
                        .email(email)
                        .password(passwordEncoder.encode(password))
                        .build());

        user.setName(hospital.getHospitalName());
        user.setPhone(hospital.getPhone());
        user.setHospitalId(hospital.getId());
        user.setRole(Role.ROLE_HOSPITAL);
        user.setPassword(passwordEncoder.encode(password));

        userRepository.save(user);
    }

    private Hospital ensureCareCenter(String[] center) {

        Hospital hospital = hospitalRepository.findAll()
                .stream()
                .filter(existing -> existing.getHospitalName().equalsIgnoreCase(center[0]))
                .findFirst()
                .orElseGet(() -> Hospital.builder().hospitalName(center[0]).build());

        hospital.setLocation(center[1]);
        hospital.setAddress(center[2]);
        hospital.setCenterType(center[3]);
        hospital.setSpecialties(center[4]);
        hospital.setServices(center[5]);
        hospital.setImageUrl(center[6]);
        hospital.setRating(Double.valueOf(center[7]));
        hospital.setTotalPatients(Integer.valueOf(center[8]));
        hospital.setCrowdStatus(center[9]);
        hospital.setLatitude(Double.valueOf(center[10]));
        hospital.setLongitude(Double.valueOf(center[11]));
        hospital.setEmergencyBeds(Integer.valueOf(center[12]));
        hospital.setAmbulanceAvailable(Boolean.valueOf(center[13]));
        hospital.setOpenNow(Boolean.valueOf(center[14]));
        hospital.setPhone(center[15]);
        hospital.setOperatingHours(center[16]);
        hospital.setEmergencyContact(center[15]);
        hospital.setEmail(buildCenterEmail(center[0]));
        hospital.setState(resolveState(center[1]));
        hospital.setBloodBankAvailable("BLOOD_CENTER".equals(center[3]) || center[4].toLowerCase().contains("blood"));
        hospital.setIcuAvailable("HOSPITAL".equals(center[3]) || center[4].toLowerCase().contains("icu") || center[5].toLowerCase().contains("critical"));
        hospital.setTwentyFourSeven("24/7".equalsIgnoreCase(center[16]));
        hospital.setBedAvailability(Integer.valueOf(center[12]));
        hospital.setReviewsCount(120 + Integer.parseInt(center[8]));
        hospital.setPopularityScore(50 + Integer.parseInt(center[8]));
        hospital.setShortDescription(center[5]);
        hospital.setBloodGroupsAvailable("O+, A+, B+, AB+, O-, A-, B-, AB-");
        hospital.setGalleryImages(center[6] + "," + center[6] + "&sat=-100");

        return hospitalRepository.save(hospital);
    }

    private String resolveState(String city) {
        return switch (city.toLowerCase()) {
            case "hyderabad", "warangal", "secunderabad" -> "Telangana";
            case "vijayawada", "guntur", "visakhapatnam", "tirupati", "kurnool" -> "Andhra Pradesh";
            case "new delhi" -> "Delhi";
            case "chennai" -> "Tamil Nadu";
            case "bengaluru" -> "Karnataka";
            case "mumbai", "pune" -> "Maharashtra";
            case "kolkata" -> "West Bengal";
            case "kochi" -> "Kerala";
            case "ahmedabad" -> "Gujarat";
            case "jaipur" -> "Rajasthan";
            case "lucknow" -> "Uttar Pradesh";
            case "chandigarh" -> "Chandigarh";
            case "bhubaneswar" -> "Odisha";
            case "guwahati" -> "Assam";
            case "indore", "bhopal" -> "Madhya Pradesh";
            case "panaji" -> "Goa";
            case "patna" -> "Bihar";
            case "coimbatore" -> "Tamil Nadu";
            default -> "India";
        };
    }

    private String buildCenterEmail(String centerName) {
        return centerName.toLowerCase()
                .replaceAll("[^a-z0-9]+", ".")
                .replaceAll("(^\\.|\\.$)", "")
                + "@smarthealthpartner.in";
    }

    private Hospital ensureHospital(
            String name,
            String location,
            String address,
            String imageUrl,
            Double rating,
            Integer totalPatients,
            String crowdStatus
    ) {

        return hospitalRepository.findAll()
                .stream()
                .filter(hospital -> hospital.getHospitalName().equalsIgnoreCase(name))
                .findFirst()
                .orElseGet(() -> hospitalRepository.save(
                        Hospital.builder()
                                .hospitalName(name)
                                .location(location)
                                .address(address)
                                .imageUrl(imageUrl)
                                .rating(rating)
                                .totalPatients(totalPatients)
                                .crowdStatus(crowdStatus)
                                .build()
                ));
    }

    private Department ensureDepartment(
            String name,
            Hospital hospital
    ) {

        return departmentRepository.findByHospitalId(hospital.getId())
                .stream()
                .filter(department -> department.getDepartmentName().equalsIgnoreCase(name))
                .findFirst()
                .orElseGet(() -> departmentRepository.save(
                        Department.builder()
                                .departmentName(name)
                                .hospital(hospital)
                                .build()
                ));
    }

    private Doctor ensureDoctor(
            String name,
            String specialization,
            String qualification,
            Integer experience,
            Double fee,
            String days,
            String time,
            Hospital hospital,
            Department department,
            String imageUrl
    ) {

        return doctorRepository.findByDoctorNameContainingIgnoreCase(name)
                .stream()
                .filter(doctor -> doctor.getDoctorName().equalsIgnoreCase(name))
                .findFirst()
                .map(existing -> {
                    existing.setApprovalStatus(DoctorApprovalStatus.APPROVED);
                    existing.setHospital(hospital);
                    existing.setDepartment(department);
                    return doctorRepository.save(existing);
                })
                .orElseGet(() -> doctorRepository.save(
                        doctor(
                                name,
                                specialization,
                                qualification,
                                experience,
                                fee,
                                days,
                                time,
                                hospital,
                                department,
                                imageUrl
                        )
                ));
    }

    private Doctor doctor(
            String name,
            String specialization,
            String qualification,
            Integer experience,
            Double fee,
            String days,
            String time,
            Hospital hospital,
            Department department,
            String imageUrl
    ) {

        return Doctor.builder()
                .doctorName(name)
                .specialization(specialization)
                .qualification(qualification)
                .experience(experience)
                .consultationFee(fee)
                .availableDays(days)
                .availableTime(time)
                .imageUrl(imageUrl)
                .approvalStatus(DoctorApprovalStatus.APPROVED)
                .hospital(hospital)
                .department(department)
                .build();
    }
}
