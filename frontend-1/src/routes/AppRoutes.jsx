import { BrowserRouter, Route, Routes } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";
import AuthLayout from "../layouts/AuthLayout";
import DoctorLayout from "../layouts/DoctorLayout";
import HospitalLayout from "../layouts/HospitalLayout";
import MainLayout from "../layouts/MainLayout";
import PatientLayout from "../layouts/PatientLayout";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminDoctorApprovals from "../pages/admin/AdminDoctorApprovals";
import AdminUsers from "../pages/admin/AdminUsers";
import HealthAnalytics from "../pages/admin/HealthAnalytics";
import AddMedicalRecord from "../pages/doctor/AddMedicalRecord";
import AddPrescription from "../pages/doctor/AddPrescription";
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import DoctorProfile from "../pages/doctor/DoctorProfile";
import QueueManagement from "../pages/doctor/QueueManagement";
import CareModules from "../pages/home/CareModules";
import ForHospitals from "../pages/home/ForHospitals";
import Home from "../pages/home/Home";
import HospitalDetails from "../pages/home/HospitalDetails";
import Hospitals from "../pages/home/Hospitals";
import PartnerWithUs from "../pages/home/PartnerWithUs";
import HospitalDashboard from "../pages/hospital/HospitalDashboard";
import AccessibilityCenter from "../pages/patient/AccessibilityCenter";
import AddFamilyMember from "../pages/patient/AddFamilyMember";
import CareMarketplace from "../pages/patient/CareMarketplace";
import EmergencyCare from "../pages/patient/EmergencyCare";
import FamilyDashboard from "../pages/patient/FamilyDashboard";
import InsuranceCenter from "../pages/patient/InsuranceCenter";
import MedicalHistory from "../pages/patient/MedicalHistory";
import MedicineReminders from "../pages/patient/MedicineReminders";
import MyAppointments from "../pages/patient/MyAppointments";
import PatientDashboard from "../pages/patient/PatientDashboard";
import PharmacyNetwork from "../pages/patient/PharmacyNetwork";
import PregnancyDashboard from "../pages/patient/PregnancyDashboard";
import RegisterPregnancy from "../pages/patient/RegisterPregnancy";
import ProtectedRoute from "./ProtectedRoute";
import RoleProtectedRoute from "./RoleProtectedRoute";

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/hospitals" element={<Hospitals />} />
          <Route path="/hospital/:id" element={<HospitalDetails />} />
          <Route path="/doctor/:id" element={<DoctorProfile />} />
          <Route path="/care-modules" element={<CareModules />} />
          <Route path="/for-hospitals" element={<ForHospitals />} />
        </Route>

        <Route path="/partner-with-us" element={<PartnerWithUs />} />

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        <Route
          path="/patient"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={["ROLE_USER"]}>
                <PatientLayout />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<PatientDashboard />} />
          <Route path="appointments" element={<MyAppointments />} />
          <Route path="history" element={<MedicalHistory />} />
          <Route path="medicines" element={<MedicineReminders />} />
          <Route path="pregnancy" element={<PregnancyDashboard />} />
          <Route path="register-pregnancy" element={<RegisterPregnancy />} />
          <Route path="family" element={<FamilyDashboard />} />
          <Route path="add-family-member" element={<AddFamilyMember />} />
          <Route path="marketplace" element={<CareMarketplace />} />
          <Route path="emergency" element={<EmergencyCare />} />
          <Route path="insurance" element={<InsuranceCenter />} />
          <Route path="pharmacy" element={<PharmacyNetwork />} />
          <Route path="accessibility" element={<AccessibilityCenter />} />
        </Route>

        <Route
          path="/hospital-partner"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={["ROLE_HOSPITAL"]}>
                <HospitalLayout />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<HospitalDashboard />} />
          <Route path="op-requests" element={<HospitalDashboard />} />
          <Route path="care-routing" element={<HospitalDashboard />} />
          <Route path="profile" element={<HospitalDashboard />} />
          <Route path="doctors" element={<HospitalDashboard />} />
          <Route path="reports" element={<HospitalDashboard />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={["ROLE_ADMIN"]}>
                <AdminLayout />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="doctors" element={<AdminDoctorApprovals />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="analytics" element={<HealthAnalytics />} />
          <Route path="hospital-ops" element={<HospitalDashboard />} />
        </Route>

        <Route
          path="/doctor"
          element={
            <ProtectedRoute>
              <RoleProtectedRoute allowedRoles={["ROLE_DOCTOR"]}>
                <DoctorLayout />
              </RoleProtectedRoute>
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DoctorDashboard />} />
          <Route path="add-record" element={<AddMedicalRecord />} />
          <Route path="add-prescription" element={<AddPrescription />} />
          <Route path="queue" element={<QueueManagement />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
