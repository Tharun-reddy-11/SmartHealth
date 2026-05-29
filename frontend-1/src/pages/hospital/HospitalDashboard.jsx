import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LuBadgeCheck,
  LuBuilding2,
  LuCalendarCheck,
  LuClock3,
  LuCreditCard,
  LuDownload,
  LuFileText,
  LuImage,
  LuIndianRupee,
  LuRadioTower,
  LuSave,
  LuSend,
  LuSettings2,
  LuStethoscope,
} from "react-icons/lu";

import { getHospitalAppointments, updateAppointmentStatus } from "../../services/appointmentService";
import { addDepartment, getDepartmentsByHospital } from "../../services/departmentService";
import { addDoctor, getDoctorsByHospital, getManageableDoctorsByHospital } from "../../services/doctorService";
import { getAllHospitals, updateHospital } from "../../services/hospitalService";
import { getHospitalCareRequestsPaged, routeCareRequest } from "../../services/marketplaceService";
import { connectCareRequestSocket } from "../../services/websocketService";
import { uploadImage } from "../../services/uploadService";
import { getApiErrorMessage } from "../../utils/apiError";
import { getCurrentUser } from "../../utils/auth";
import { fieldError, getFieldErrors } from "../../utils/fieldErrors";

const blankProfile = {
  hospitalName: "",
  location: "",
  address: "",
  imageUrl: "",
  centerType: "HOSPITAL",
  specialties: "",
  services: "",
  phone: "",
  emergencyContact: "",
  email: "",
  state: "",
  operatingHours: "24/7",
  latitude: "",
  longitude: "",
  emergencyBeds: 0,
  ambulanceAvailable: true,
  bloodBankAvailable: false,
  icuAvailable: true,
  twentyFourSeven: true,
  openNow: true,
  bedAvailability: 0,
  reviewsCount: 0,
  popularityScore: 50,
  shortDescription: "",
  bloodGroupsAvailable: "O+, A+, B+, AB+, O-, A-, B-, AB-",
  galleryImages: "",
  rating: 4.5,
  totalPatients: 0,
};

export default function HospitalDashboard() {
  const location = useLocation();
  const user = getCurrentUser();
  const isHospitalPartner = user.role === "ROLE_HOSPITAL";
  const managedHospitalId = isHospitalPartner ? user.hospitalId : null;
  const [hospitals, setHospitals] = useState([]);
  const [careRequests, setCareRequests] = useState([]);
  const [opAppointments, setOpAppointments] = useState([]);
  const [approvedDoctors, setApprovedDoctors] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [activeHospitalId, setActiveHospitalId] = useState(managedHospitalId ? String(managedHospitalId) : "");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [requestPage, setRequestPage] = useState(0);
  const [requestPageMeta, setRequestPageMeta] = useState({ totalPages: 1 });
  const [liveEvents, setLiveEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [departmentForm, setDepartmentForm] = useState({ departmentName: "" });
  const [profileForm, setProfileForm] = useState(blankProfile);
  const [doctorForm, setDoctorForm] = useState({
    doctorName: "",
    specialization: "",
    qualification: "",
    experience: "",
    consultationFee: "",
    availableDays: "Mon-Sat",
    availableTime: "09:00 AM - 05:00 PM",
    imageUrl: "",
    certificateUrl: "",
    certificateDetails: "",
    departmentId: "",
  });
  const [routingForm, setRoutingForm] = useState({
    hospitalId: "",
    assignedDoctorId: "",
    status: "ACCEPTED",
    assignedSlot: "",
    bedNumber: "",
    bedHoldCode: "",
    estimatedMinutes: 20,
    billAmount: "",
    amountPaid: "",
    billDescription: "",
    billImage: "",
    paymentStatus: "NOT_REQUESTED",
    paymentMethod: "",
    paymentReference: "",
    reportTitle: "",
    reportImage: "",
    reportNotes: "",
    hospitalNotes: "",
  });

  const activeView = useMemo(() => {
    if (!isHospitalPartner) {
      return "admin";
    }
    if (location.pathname.includes("op-requests")) return "op";
    if (location.pathname.includes("care-routing")) return "routing";
    if (location.pathname.includes("profile")) return "profile";
    if (location.pathname.includes("doctors")) return "doctors";
    if (location.pathname.includes("reports")) return "reports";
    return "overview";
  }, [isHospitalPartner, location.pathname]);

  const fetchData = useCallback(async () => {
    try {
      const hospitalData = await getAllHospitals();
      const visibleHospitals = managedHospitalId
        ? hospitalData.filter((hospital) => String(hospital.id) === String(managedHospitalId))
        : hospitalData;
      const hospitalId = managedHospitalId || activeHospitalId || hospitalData[0]?.id || "";

      setHospitals(visibleHospitals.length > 0 ? visibleHospitals : hospitalData);

      if (!hospitalId) {
        setCareRequests([]);
        setOpAppointments([]);
        setApprovedDoctors([]);
        setAllDoctors([]);
        setDepartments([]);
        return;
      }

      const [careRequestData, appointmentData, approvedDoctorData, manageDoctorData, departmentData] = await Promise.all([
        getHospitalCareRequestsPaged(hospitalId, requestPage, 8),
        getHospitalAppointments(hospitalId),
        getDoctorsByHospital(hospitalId),
        getManageableDoctorsByHospital(hospitalId),
        getDepartmentsByHospital(hospitalId),
      ]);

      setCareRequests(careRequestData.content || []);
      setRequestPageMeta({ totalPages: careRequestData.totalPages || 1 });
      setOpAppointments(appointmentData || []);
      setApprovedDoctors(approvedDoctorData || []);
      setAllDoctors(manageDoctorData || []);
      setDepartments(departmentData || []);
      setActiveHospitalId(String(hospitalId));

      const active = (visibleHospitals.length > 0 ? visibleHospitals : hospitalData)
        .find((hospital) => String(hospital.id) === String(hospitalId));
      if (active) {
        setProfileForm(toProfileForm(active));
      }
      setError("");
    } catch (fetchError) {
      setError(getApiErrorMessage(fetchError, "Could not load hospital desk data."));
    }
  }, [activeHospitalId, managedHospitalId, requestPage]);

  useEffect(() => {
    fetchData();

    const disconnect = connectCareRequestSocket({
      onEvent: (event) => {
        if (event.careRequest && String(event.careRequest.hospital?.id || "") === String(activeHospitalId)) {
          setCareRequests((current) => mergeCareRequest(current, event.careRequest));
        }

        setLiveEvents((current) => [event, ...current].slice(0, 6));
      },
      onConnectionError: () => console.log("Hospital care request socket unavailable"),
    });
    const refreshTimer = setInterval(() => fetchData().catch(console.log), 15000);

    return () => {
      disconnect();
      clearInterval(refreshTimer);
    };
  }, [fetchData, activeHospitalId]);

  const activeHospital = hospitals.find((hospital) => String(hospital.id) === String(activeHospitalId));
  const pendingDoctors = allDoctors.filter((doctor) => doctor.approvalStatus === "PENDING").length;
  const waitingRequests = careRequests.filter((request) => request.status === "REQUESTED").length;
  const pendingOp = opAppointments.filter((item) => item.status === "PENDING").length;
  const totalBilled = careRequests.reduce((total, request) => total + Number(request.billAmount || 0), 0);
  const totalPaid = careRequests
    .filter((request) => request.paymentStatus === "PAID")
    .reduce((total, request) => total + Number(request.amountPaid || request.billAmount || 0), 0);
  const pendingPayments = careRequests.filter((request) => request.billAmount && request.paymentStatus !== "PAID").length;
  const reportsReady = careRequests.filter((request) => request.reportImage || request.reportTitle).length;

  const selectCareRequest = (request) => {
    const hospitalId = managedHospitalId || request.hospital?.id || Number(activeHospitalId) || hospitals[0]?.id || "";
    setSelectedRequest(request);
    setRoutingForm({
      hospitalId,
      assignedDoctorId: request.assignedDoctor?.id || "",
      status: request.status === "REQUESTED" ? "ACCEPTED" : request.status,
      assignedSlot: request.assignedSlot || request.preferredTime || "",
      bedNumber: request.bedNumber || "",
      bedHoldCode: request.bedHoldCode || `BED-${request.id}`,
      estimatedMinutes: request.estimatedMinutes || 20,
      billAmount: request.billAmount || "",
      amountPaid: request.amountPaid || "",
      billDescription: request.billDescription || "",
      billImage: request.billImage || "",
      paymentStatus: request.paymentStatus || (request.billAmount ? "PAYMENT_DUE" : "NOT_REQUESTED"),
      paymentMethod: request.paymentMethod || "",
      paymentReference: request.paymentReference || "",
      reportTitle: request.reportTitle || "",
      reportImage: request.reportImage || "",
      reportNotes: request.reportNotes || "",
      hospitalNotes: request.hospitalNotes || "",
    });
  };

  const submitRouting = async (event) => {
    event.preventDefault();

    if (!selectedRequest) return;
    setError("");
    setFieldErrors({});

    try {
      await routeCareRequest(selectedRequest.id, {
        ...routingForm,
        hospitalId: Number(routingForm.hospitalId),
        assignedDoctorId: routingForm.assignedDoctorId ? Number(routingForm.assignedDoctorId) : null,
        estimatedMinutes: Number(routingForm.estimatedMinutes),
        billAmount: routingForm.billAmount === "" ? null : Number(routingForm.billAmount),
        amountPaid: routingForm.amountPaid === "" ? null : Number(routingForm.amountPaid),
        paymentStatus: routingForm.billAmount && routingForm.paymentStatus === "NOT_REQUESTED"
          ? "PAYMENT_DUE"
          : routingForm.paymentStatus,
      });
      setMessage(`Care request #${selectedRequest.id} updated and visible to the patient.`);
      setSelectedRequest(null);
      fetchData();
    } catch (routeError) {
      setFieldErrors(getFieldErrors(routeError));
      setError(getApiErrorMessage(routeError, "Could not save routing update."));
    }
  };

  const quickRequestStatus = async (request, status) => {
    setError("");
    try {
      await routeCareRequest(request.id, {
        status,
        hospitalId: managedHospitalId || request.hospital?.id || Number(activeHospitalId) || null,
        hospitalNotes: status === "REJECTED" ? "Request rejected by the assigned hospital." : "Request accepted by the assigned hospital.",
      });
      setMessage(`Care request #${request.id} marked ${status}.`);
      fetchData();
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, `Could not update request #${request.id}.`));
    }
  };

  const quickAppointmentStatus = async (appointment, status) => {
    setError("");
    try {
      await updateAppointmentStatus(appointment.id, status);
      setMessage(`OP booking #${appointment.id} marked ${status}.`);
      fetchData();
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, `Could not update OP booking #${appointment.id}.`));
    }
  };

  const submitDepartment = async (event) => {
    event.preventDefault();
    const hospitalId = managedHospitalId || Number(activeHospitalId);

    if (!hospitalId) {
      setError("This hospital account is not linked to a care center yet.");
      return;
    }

    try {
      await addDepartment({ departmentName: departmentForm.departmentName, hospitalId });
      setDepartmentForm({ departmentName: "" });
      setMessage("Specialty/service added to this hospital.");
      fetchData();
    } catch (setupError) {
      setError(getApiErrorMessage(setupError, "Could not add specialty."));
    }
  };

  const submitDoctor = async (event) => {
    event.preventDefault();
    const hospitalId = managedHospitalId || Number(activeHospitalId);

    if (!hospitalId) {
      setError("This hospital account is not linked to a care center yet.");
      return;
    }

    try {
      await addDoctor({
        ...doctorForm,
        hospitalId,
        departmentId: doctorForm.departmentId ? Number(doctorForm.departmentId) : null,
        experience: doctorForm.experience === "" ? null : Number(doctorForm.experience),
        consultationFee: doctorForm.consultationFee === "" ? null : Number(doctorForm.consultationFee),
      });
      setDoctorForm({
        doctorName: "",
        specialization: "",
        qualification: "",
        experience: "",
        consultationFee: "",
        availableDays: "Mon-Sat",
        availableTime: "09:00 AM - 05:00 PM",
        imageUrl: "",
        certificateUrl: "",
        certificateDetails: "",
        departmentId: "",
      });
      setMessage("Doctor submitted for SmartHealth admin approval.");
      fetchData();
    } catch (setupError) {
      setError(getApiErrorMessage(setupError, "Could not submit doctor for approval."));
    }
  };

  const submitProfile = async (event) => {
    event.preventDefault();
    const hospitalId = managedHospitalId || Number(activeHospitalId);

    try {
      await updateHospital(hospitalId, profilePayload(profileForm));
      setMessage("Hospital data updated.");
      fetchData();
    } catch (profileError) {
      setError(getApiErrorMessage(profileError, "Could not update hospital data."));
    }
  };

  const handleUpload = (field, file) => {
    if (!file) return;

    uploadImage(file)
      .then((url) => {
        setRoutingForm((current) => ({ ...current, [field]: url }));
      })
      .catch(() => setError("Image upload failed. Please try again."));
  };

  const handleDoctorUpload = (field, file) => {
    if (!file) return;

    uploadImage(file)
      .then((url) => {
        setDoctorForm((current) => ({ ...current, [field]: url }));
      })
      .catch(() => setError("Doctor file upload failed. Please try again."));
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-slate-950 p-6 text-white shadow-2xl shadow-cyan-950/10 md:p-8">
        <img
          src="https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1800&q=85"
          alt="Hospital care operations"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/82 to-cyan-950/55" />
        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-cyan-300">
              {isHospitalPartner ? "Hospital desk" : "Admin hospital operations"}
            </p>
            <h1 className="mt-3 max-w-4xl text-4xl font-black leading-tight md:text-6xl">
              {activeHospital?.hospitalName || "Real-time hospital desk"}
            </h1>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-cyan-50">
              {isHospitalPartner
                ? "Manage hospital data, submit doctors for approval, and act on OP and care requests from one workspace."
                : "Monitor hospital request queues and patient routing without editing hospital-owned doctor setup."}
            </p>
          </div>

          {isHospitalPartner ? (
            <span className="rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-sm font-black backdrop-blur">
              Hospital ID #{managedHospitalId || "not linked"}
            </span>
          ) : (
            <select
              value={activeHospitalId}
              onChange={(event) => {
                setActiveHospitalId(event.target.value);
                setRequestPage(0);
              }}
              className="rounded-2xl border border-white/20 bg-white px-4 py-3 text-sm font-black text-slate-950 outline-none"
            >
              {hospitals.map((hospital) => (
                <option key={hospital.id} value={hospital.id}>
                  {hospital.hospitalName}
                </option>
              ))}
            </select>
          )}
        </div>
      </header>

      {message && <Alert tone="success">{message}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      {(activeView === "overview" || activeView === "admin") && (
        <>
          {isHospitalPartner && (
            <section className="grid gap-4 md:grid-cols-4">
              <WorkspaceLink to="/hospital-partner/op-requests" icon={LuCalendarCheck} title="Incoming OP" value={pendingOp} />
              <WorkspaceLink to="/hospital-partner/care-routing" icon={LuRadioTower} title="Care requests" value={waitingRequests} />
              <WorkspaceLink to="/hospital-partner/doctors" icon={LuStethoscope} title="Doctors pending" value={pendingDoctors} />
              <WorkspaceLink to="/hospital-partner/profile" icon={LuSettings2} title="Profile strength" value="Live" />
            </section>
          )}

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <Metric icon={LuBuilding2} label="Centers managed" value={hospitals.length} tone="emerald" />
            <Metric icon={LuCalendarCheck} label="OP bookings" value={opAppointments.length} tone="cyan" />
            <Metric icon={LuClock3} label="Pending OP" value={pendingOp} tone="amber" />
            <Metric icon={LuRadioTower} label="Waiting requests" value={waitingRequests} tone="rose" />
            <Metric icon={LuCreditCard} label="Total earnings" value={`Rs. ${Math.round(totalPaid)}`} tone="emerald" />
          </section>

          {liveEvents.length > 0 && <LiveFeed events={liveEvents} />}
        </>
      )}

      {(activeView === "op" || activeView === "admin") && (
        <OpRequests appointments={opAppointments} onStatus={quickAppointmentStatus} />
      )}

      {(activeView === "routing" || activeView === "admin") && (
        <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
          <CareRouting
            careRequests={careRequests}
            requestPage={requestPage}
            requestPageMeta={requestPageMeta}
            setRequestPage={setRequestPage}
            selectCareRequest={selectCareRequest}
            quickRequestStatus={quickRequestStatus}
          />
          <RoutingForm
            selectedRequest={selectedRequest}
            routingForm={routingForm}
            setRoutingForm={setRoutingForm}
            approvedDoctors={approvedDoctors}
            hospitals={hospitals}
            fieldErrors={fieldErrors}
            submitRouting={submitRouting}
            handleUpload={handleUpload}
            adminMode={!isHospitalPartner}
          />
        </section>
      )}

      {isHospitalPartner && activeView === "reports" && (
        <BillingReports
          careRequests={careRequests}
          totalBilled={totalBilled}
          totalPaid={totalPaid}
          pendingPayments={pendingPayments}
          reportsReady={reportsReady}
          selectedRequest={selectedRequest}
          routingForm={routingForm}
          setRoutingForm={setRoutingForm}
          approvedDoctors={approvedDoctors}
          fieldErrors={fieldErrors}
          submitRouting={submitRouting}
          handleUpload={handleUpload}
          selectCareRequest={selectCareRequest}
        />
      )}

      {isHospitalPartner && activeView === "profile" && (
        <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
          <HospitalProfile form={profileForm} setForm={setProfileForm} submitProfile={submitProfile} />
          <Specialties departments={departments} departmentForm={departmentForm} setDepartmentForm={setDepartmentForm} submitDepartment={submitDepartment} />
        </section>
      )}

      {isHospitalPartner && activeView === "doctors" && (
        <section className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <DoctorSubmission
            doctorForm={doctorForm}
            setDoctorForm={setDoctorForm}
            submitDoctor={submitDoctor}
            handleDoctorUpload={handleDoctorUpload}
          />
          <DoctorRoster doctors={allDoctors} />
        </section>
      )}
    </div>
  );
}

function BillingReports({
  careRequests,
  totalBilled,
  totalPaid,
  pendingPayments,
  reportsReady,
  selectedRequest,
  routingForm,
  setRoutingForm,
  approvedDoctors,
  fieldErrors,
  submitRouting,
  handleUpload,
  selectCareRequest,
}) {
  const billableRequests = careRequests.filter((request) => request.status !== "REJECTED");

  return (
    <section className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <Metric icon={LuIndianRupee} label="Total bills raised" value={`Rs. ${Math.round(totalBilled)}`} tone="cyan" />
        <Metric icon={LuCreditCard} label="Total earnings" value={`Rs. ${Math.round(totalPaid)}`} tone="emerald" />
        <Metric icon={LuClock3} label="Pending payments" value={pendingPayments} tone="amber" />
        <Metric icon={LuFileText} label="Reports ready" value={reportsReady} tone="rose" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-xl shadow-slate-200/60">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
                <LuFileText className="text-emerald-600" />
                Bills, reports, and payments
              </h2>
              <p className="mt-1 text-sm font-semibold text-slate-500">
                Upload patient bills/reports, notify patients, and track paid earnings.
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {billableRequests.map((request) => (
              <article key={request.id} className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-emerald-50 p-4">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide text-emerald-700">
                      Request #{request.id} - {request.requestType}
                    </p>
                    <h3 className="mt-1 text-lg font-black text-slate-950">{request.patient?.name || "Patient"}</h3>
                    <p className="mt-1 text-sm font-semibold text-slate-600">{request.patientCondition || request.notes || "Care request"}</p>
                    <p className="mt-2 text-xs font-bold text-slate-500">
                      Bill: {request.billAmount ? `Rs. ${request.billAmount}` : "Pending"} | Payment: {request.paymentStatus || "NOT_REQUESTED"} | Report: {request.reportTitle || "Pending"}
                    </p>
                  </div>
                  <StatusBadge status={request.paymentStatus || "NOT_REQUESTED"} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <ActionButton label="Upload / edit bill" tone="emerald" onClick={() => selectCareRequest(request)} />
                  {request.billImage && (
                    <a href={request.billImage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-white px-4 py-2 text-xs font-black text-cyan-700 transition hover:bg-cyan-50">
                      <LuDownload />
                      Bill
                    </a>
                  )}
                  {request.reportImage && (
                    <a href={request.reportImage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2 text-xs font-black text-violet-700 transition hover:bg-violet-50">
                      <LuDownload />
                      Report
                    </a>
                  )}
                </div>
              </article>
            ))}
            {billableRequests.length === 0 && <Empty label="No accepted care requests are ready for billing yet." />}
          </div>
        </section>

        <RoutingForm
          selectedRequest={selectedRequest}
          routingForm={routingForm}
          setRoutingForm={setRoutingForm}
          approvedDoctors={approvedDoctors}
          hospitals={[]}
          fieldErrors={fieldErrors}
          submitRouting={submitRouting}
          handleUpload={handleUpload}
          adminMode={false}
          billingMode
        />
      </div>
    </section>
  );
}

function OpRequests({ appointments, onStatus }) {
  return (
    <section className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
          <LuCalendarCheck className="text-cyan-600" />
          OP bookings from patients
        </h2>
        <p className="mt-1 text-sm font-semibold text-slate-500">
          Accept, reject, or complete doctor OP bookings from patient profiles.
        </p>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        {appointments.map((appointment) => (
          <article key={appointment.id} className="rounded-2xl border border-slate-100 bg-gradient-to-br from-white to-cyan-50 p-4 shadow-sm">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-cyan-700">
                  Token {appointment.tokenNumber || "-"} - {appointment.priorityLevel || "NORMAL"}
                </p>
                <h3 className="mt-1 text-lg font-black text-slate-950">
                  {appointment.patient?.name || "Patient"} with {appointment.doctor?.doctorName || "Doctor"}
                </h3>
                <p className="mt-1 text-sm font-semibold text-slate-600">
                  {formatAppointmentDate(appointment.appointmentDate)} at {appointment.slotTime || "slot pending"}
                </p>
                <p className="mt-2 text-sm text-slate-600">{appointment.symptoms}</p>
                {appointment.notes && <p className="mt-2 text-xs font-bold text-slate-500">{appointment.notes}</p>}
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Queue: {appointment.queuePosition || "-"} | Wait: {appointment.estimatedWaitingMinutes || 0} min
                </p>
              </div>
              <StatusBadge status={appointment.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <ActionButton label="Accept" tone="emerald" onClick={() => onStatus(appointment, "APPROVED")} />
              <ActionButton label="Reject" tone="rose" onClick={() => onStatus(appointment, "REJECTED")} />
              <ActionButton label="Complete" tone="blue" onClick={() => onStatus(appointment, "COMPLETED")} />
            </div>
          </article>
        ))}
        {appointments.length === 0 && <Empty label="No OP bookings for this hospital yet." />}
      </div>
    </section>
  );
}

function CareRouting({ careRequests, requestPage, requestPageMeta, setRequestPage, selectCareRequest, quickRequestStatus }) {
  return (
    <section className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
        <LuRadioTower className="text-cyan-600" />
        Care routing queue
      </h2>
      <p className="mt-1 text-sm font-semibold text-slate-500">
        OP, ambulance, blood, diagnostics, medicine, and pregnancy requests for this center.
      </p>

      <div className="mt-5 space-y-3">
        {careRequests.map((request) => (
          <article key={request.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-cyan-700">
                  #{request.id} - {request.requestType} - {request.priorityLevel}
                </p>
                <h3 className="mt-1 text-lg font-black text-slate-950">
                  {request.patient?.name || "Patient"} to {request.hospital?.hospitalName || request.assignedPartnerName}
                </h3>
                <p className="mt-1 text-sm text-slate-600">{request.patientCondition || request.notes}</p>
                {request.attachmentImage && (
                  <img src={request.attachmentImage} alt="Patient uploaded report" className="mt-3 h-20 w-28 rounded-xl border border-white object-cover" />
                )}
                <p className="mt-2 text-xs font-bold text-slate-500">
                  Slot: {request.assignedSlot || "Pending"} | Bed: {request.bedNumber || request.bedHoldCode || "Pending"} | Bill: {request.billAmount ? `Rs. ${request.billAmount}` : "Pending"}
                </p>
              </div>
              <StatusBadge status={request.status} />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <ActionButton label="Route / Upload" tone="cyan" onClick={() => selectCareRequest(request)} />
              <ActionButton label="Accept" tone="emerald" onClick={() => quickRequestStatus(request, "ACCEPTED")} />
              <ActionButton label="Reject" tone="rose" onClick={() => quickRequestStatus(request, "REJECTED")} />
              <ActionButton label="Complete" tone="blue" onClick={() => quickRequestStatus(request, "COMPLETED")} />
            </div>
          </article>
        ))}
        {careRequests.length === 0 && <Empty label="No patient marketplace requests for this hospital yet." />}
      </div>

      {requestPageMeta.totalPages > 1 && (
        <div className="mt-5 flex items-center justify-end gap-2">
          <ActionButton label="Previous" tone="slate" disabled={requestPage <= 0} onClick={() => setRequestPage((current) => Math.max(0, current - 1))} />
          <span className="text-xs font-bold text-slate-500">
            Page {requestPage + 1} / {requestPageMeta.totalPages}
          </span>
          <ActionButton label="Next" tone="slate" disabled={requestPage >= requestPageMeta.totalPages - 1} onClick={() => setRequestPage((current) => current + 1)} />
        </div>
      )}
    </section>
  );
}

function RoutingForm({ selectedRequest, routingForm, setRoutingForm, approvedDoctors, hospitals, fieldErrors, submitRouting, handleUpload, adminMode, billingMode = false }) {
  const updateRoutingForm = (event) => {
    const { name, value } = event.target;
    setRoutingForm((current) => ({ ...current, [name]: value }));
  };

  return (
    <form onSubmit={submitRouting} className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
        {billingMode ? <LuCreditCard className="text-emerald-600" /> : <LuFileText className="text-cyan-600" />}
        {billingMode ? "Upload bill, report, and payment status" : "Assignment, bill, and report"}
      </h2>
      <p className="mt-1 text-sm font-semibold text-slate-500">
        {billingMode
          ? "Patients receive realtime notifications and can download bills/reports or pay from their dashboard."
          : "Assign staff-ready care details and keep the patient updated."}
      </p>
      {selectedRequest ? (
        <>
          <p className="mt-2 text-sm font-semibold text-slate-500">
            Updating request #{selectedRequest.id} for {selectedRequest.patient?.name || "patient"}.
          </p>
          <div className="mt-5 space-y-3">
            {adminMode && (
              <select name="hospitalId" value={routingForm.hospitalId} onChange={updateRoutingForm} className="input-modern" required>
                <option value="">Assign hospital</option>
                {hospitals.map((hospital) => (
                  <option key={hospital.id} value={hospital.id}>{hospital.hospitalName}</option>
                ))}
              </select>
            )}
            {fieldError(fieldErrors, "hospitalId") && <p className="text-xs font-semibold text-red-600">{fieldError(fieldErrors, "hospitalId")}</p>}
            <select name="assignedDoctorId" value={routingForm.assignedDoctorId} onChange={updateRoutingForm} className="input-modern">
              <option value="">Assign approved doctor</option>
              {approvedDoctors.map((doctor) => (
                <option key={doctor.id} value={doctor.id}>{doctor.doctorName} - {doctor.specialization}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-3">
              <select name="status" value={routingForm.status} onChange={updateRoutingForm} className="input-modern">
                {["ACCEPTED", "REJECTED", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <Input name="estimatedMinutes" type="number" placeholder="ETA minutes" value={routingForm.estimatedMinutes} onChange={updateRoutingForm} error={fieldError(fieldErrors, "estimatedMinutes")} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Input name="assignedSlot" placeholder="Assigned slot/time" value={routingForm.assignedSlot} onChange={updateRoutingForm} error={fieldError(fieldErrors, "assignedSlot")} />
              <Input name="bedNumber" placeholder="Bed / room number" value={routingForm.bedNumber} onChange={updateRoutingForm} required={false} />
            </div>
            <Input name="bedHoldCode" placeholder="Bed hold code" value={routingForm.bedHoldCode} onChange={updateRoutingForm} required={false} />
            <div className="grid grid-cols-[0.7fr_1.3fr] gap-3">
              <Input name="billAmount" type="number" placeholder="Bill amount" value={routingForm.billAmount} onChange={updateRoutingForm} required={false} />
              <Input name="billDescription" placeholder="Bill description" value={routingForm.billDescription} onChange={updateRoutingForm} required={false} />
            </div>
            <Input name="reportTitle" placeholder="Report title" value={routingForm.reportTitle} onChange={updateRoutingForm} required={false} />
            <div className="grid gap-3 md:grid-cols-2">
              <select name="paymentStatus" value={routingForm.paymentStatus} onChange={updateRoutingForm} className="input-modern">
                {["NOT_REQUESTED", "PAYMENT_DUE", "PAID", "REFUND_REVIEW", "REFUNDED"].map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
              <Input name="amountPaid" type="number" placeholder="Amount paid" value={routingForm.amountPaid} onChange={updateRoutingForm} required={false} />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Input name="paymentMethod" placeholder="Payment method" value={routingForm.paymentMethod} onChange={updateRoutingForm} required={false} />
              <Input name="paymentReference" placeholder="Receipt / transaction reference" value={routingForm.paymentReference} onChange={updateRoutingForm} required={false} />
            </div>
            <textarea name="reportNotes" placeholder="Report notes, prescriptions, observations, follow-up instructions" value={routingForm.reportNotes} onChange={updateRoutingForm} className="input-modern min-h-28" />
            <textarea name="hospitalNotes" placeholder="Hospital notes for patient" value={routingForm.hospitalNotes} onChange={updateRoutingForm} className="input-modern min-h-28" />
            <div className="grid gap-3 md:grid-cols-2">
              <UploadButton icon={LuIndianRupee} label="Upload bill image" onChange={(file) => handleUpload("billImage", file)} active={Boolean(routingForm.billImage)} />
              <UploadButton icon={LuFileText} label="Upload report image" onChange={(file) => handleUpload("reportImage", file)} active={Boolean(routingForm.reportImage)} />
            </div>
          </div>
          <Submit label="Save routing update" />
        </>
      ) : (
        <div className="mt-5 rounded-2xl bg-cyan-50 p-5 text-sm font-semibold leading-6 text-cyan-800">
          {billingMode
            ? "Select a patient request from the billing list to upload bill, report, receipt, and payment details."
            : "Select a care request to assign an approved doctor, slot, bed, bill, and report details."}
        </div>
      )}
    </form>
  );
}

function HospitalProfile({ form, setForm, submitProfile }) {
  const update = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  return (
    <form onSubmit={submitProfile} className="rounded-3xl border border-emerald-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
        <LuSettings2 className="text-emerald-600" />
        Hospital data and services
      </h2>
      <p className="mt-1 text-sm font-semibold text-slate-500">
        This information is shown to patients before they request care.
      </p>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <Input name="hospitalName" placeholder="Hospital name" value={form.hospitalName} onChange={update} />
        <Input name="location" placeholder="City" value={form.location} onChange={update} />
        <Input name="address" placeholder="Address" value={form.address} onChange={update} />
        <Input name="state" placeholder="State" value={form.state} onChange={update} required={false} />
        <Input name="centerType" placeholder="Center type" value={form.centerType} onChange={update} />
        <Input name="operatingHours" placeholder="Operating hours" value={form.operatingHours} onChange={update} />
        <Input name="phone" placeholder="Phone" value={form.phone} onChange={update} required={false} />
        <Input name="email" type="email" placeholder="Email" value={form.email} onChange={update} required={false} />
        <Input name="emergencyBeds" type="number" placeholder="Emergency beds" value={form.emergencyBeds} onChange={update} required={false} />
        <Input name="bedAvailability" type="number" placeholder="Bed availability" value={form.bedAvailability} onChange={update} required={false} />
        <Input name="rating" type="number" step="0.1" placeholder="Rating" value={form.rating} onChange={update} />
        <Input name="totalPatients" type="number" placeholder="Current patients/crowd count" value={form.totalPatients} onChange={update} />
        <Input name="imageUrl" placeholder="Hero image URL" value={form.imageUrl} onChange={update} className="md:col-span-2" />
        <textarea name="specialties" placeholder="Specialties: cardiology, pediatrics, MRI, blood bank..." value={form.specialties} onChange={update} className="input-modern min-h-24 md:col-span-2" />
        <textarea name="services" placeholder="Services offered" value={form.services} onChange={update} className="input-modern min-h-24 md:col-span-2" />
        <textarea name="shortDescription" placeholder="Short public description" value={form.shortDescription} onChange={update} className="input-modern min-h-24 md:col-span-2" />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-3">
        <Toggle name="ambulanceAvailable" label="Ambulance ready" checked={form.ambulanceAvailable} onChange={update} />
        <Toggle name="icuAvailable" label="ICU available" checked={form.icuAvailable} onChange={update} />
        <Toggle name="twentyFourSeven" label="24/7 service" checked={form.twentyFourSeven} onChange={update} />
      </div>
      <Submit label="Save hospital data" icon={LuSave} />
    </form>
  );
}

function Specialties({ departments, departmentForm, setDepartmentForm, submitDepartment }) {
  return (
    <form onSubmit={submitDepartment} className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
        <LuBuilding2 className="text-cyan-600" />
        Services and specialties
      </h2>
      <p className="mt-1 text-sm font-semibold text-slate-500">
        Add care categories patients can browse before booking.
      </p>
      <div className="mt-5 flex gap-3">
        <input
          name="departmentName"
          value={departmentForm.departmentName}
          onChange={(event) => setDepartmentForm({ departmentName: event.target.value })}
          placeholder="Cardiology, Pediatrics, MRI, Blood bank..."
          className="input-modern min-w-0 flex-1"
          required
        />
        <button type="submit" className="rounded-2xl bg-cyan-500 px-5 py-3 text-sm font-black text-white transition hover:bg-cyan-600">
          Add
        </button>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {departments.map((department) => (
          <span key={department.id} className="rounded-full bg-cyan-50 px-4 py-2 text-xs font-black text-cyan-700">
            {department.departmentName}
          </span>
        ))}
        {departments.length === 0 && <span className="text-sm font-semibold text-slate-500">No specialties added yet.</span>}
      </div>
    </form>
  );
}

function DoctorSubmission({ doctorForm, setDoctorForm, submitDoctor, handleDoctorUpload }) {
  const update = (event) => {
    setDoctorForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  return (
    <form onSubmit={submitDoctor} className="rounded-3xl border border-violet-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
        <LuStethoscope className="text-violet-600" />
        Submit doctor for approval
      </h2>
      <p className="mt-1 text-sm font-semibold text-slate-500">
        Doctors become bookable only after SmartHealth admin verifies certificate details.
      </p>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <Input name="doctorName" value={doctorForm.doctorName} onChange={update} placeholder="Doctor name" />
        <Input name="specialization" value={doctorForm.specialization} onChange={update} placeholder="Specialization" />
        <Input name="qualification" value={doctorForm.qualification} onChange={update} placeholder="Qualification" />
        <Input type="number" name="experience" value={doctorForm.experience} onChange={update} placeholder="Experience years" required={false} />
        <Input type="number" name="consultationFee" value={doctorForm.consultationFee} onChange={update} placeholder="OP fee" required={false} />
        <Input name="availableDays" value={doctorForm.availableDays} onChange={update} placeholder="Available days" required={false} />
        <Input name="availableTime" value={doctorForm.availableTime} onChange={update} placeholder="Available time" required={false} />
        <div className="grid gap-3 md:col-span-2 md:grid-cols-2">
          <UploadButton
            icon={LuFileText}
            label="Upload certificate"
            accept="image/*,.pdf"
            onChange={(file) => handleDoctorUpload("certificateUrl", file)}
            active={Boolean(doctorForm.certificateUrl)}
          />
          <UploadButton
            icon={LuImage}
            label="Upload doctor image"
            onChange={(file) => handleDoctorUpload("imageUrl", file)}
            active={Boolean(doctorForm.imageUrl)}
          />
        </div>
        <textarea name="certificateDetails" value={doctorForm.certificateDetails} onChange={update} placeholder="Hospital HR verification notes, certificate expiry, council state, or additional admin review notes..." className="input-modern min-h-28 md:col-span-2" required />
      </div>
      <Submit label="Submit doctor for approval" icon={LuSend} />
    </form>
  );
}

function DoctorRoster({ doctors }) {
  return (
    <section className="rounded-3xl border border-violet-100 bg-white p-5 shadow-xl shadow-slate-200/60">
      <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
        <LuBadgeCheck className="text-violet-600" />
        Doctor approval status
      </h2>
      <div className="mt-5 space-y-3">
        {doctors.map((doctor) => (
          <article key={doctor.id} className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-lg font-black text-slate-950">{doctor.doctorName}</p>
                <p className="mt-1 text-sm font-bold text-violet-700">{doctor.specialization || "General medicine"}</p>
                <p className="mt-2 text-sm text-slate-600">
                  {doctor.qualification || "Qualification pending"} | {doctor.availableDays || "Days pending"} | {doctor.availableTime || "Time pending"}
                </p>
                {doctor.reviewNotes && <p className="mt-2 text-xs font-semibold text-slate-500">Admin notes: {doctor.reviewNotes}</p>}
              </div>
              <StatusBadge status={doctor.approvalStatus || "PENDING"} />
            </div>
          </article>
        ))}
        {doctors.length === 0 && <Empty label="No doctors submitted yet." />}
      </div>
    </section>
  );
}

function LiveFeed({ events }) {
  return (
    <section className="rounded-3xl border border-cyan-200 bg-cyan-50 p-5">
      <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-cyan-800">
        <LuRadioTower />
        Live marketplace feed
      </p>
      <div className="mt-3 grid gap-3 md:grid-cols-3">
        {events.map((event) => (
          <div key={`${event.requestId}-${event.createdAt}`} className="rounded-2xl bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <p className="text-sm font-black text-slate-950">{event.title}</p>
            <p className="mt-1 text-sm text-slate-600">{event.message}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function WorkspaceLink({ to, icon: Icon, title, value }) {
  return (
    <Link to={to} className="group rounded-3xl border border-white bg-white p-5 shadow-xl shadow-slate-200/60 transition hover:-translate-y-1 hover:shadow-2xl">
      <div className="flex items-center justify-between">
        <span className="text-sm font-black text-slate-600">{title}</span>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-50 text-xl text-cyan-700 transition group-hover:scale-110">
          <Icon />
        </span>
      </div>
      <p className="mt-5 text-3xl font-black text-slate-950">{value}</p>
    </Link>
  );
}

function Metric({ icon: Icon, label, value, tone }) {
  const colors = {
    emerald: "from-emerald-50 to-white text-emerald-700",
    cyan: "from-cyan-50 to-white text-cyan-700",
    amber: "from-amber-50 to-white text-amber-700",
    rose: "from-rose-50 to-white text-rose-700",
  };

  return (
    <div className={`rounded-3xl border border-white bg-gradient-to-br p-5 shadow-xl shadow-slate-200/60 ${colors[tone] || colors.cyan}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-black text-slate-600">{label}</span>
        <Icon className="text-2xl" />
      </div>
      <p className="mt-5 text-4xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function Input({ className = "", type = "text", required = true, error = "", ...props }) {
  return (
    <div className={className}>
      <input type={type} className="input-modern" required={required} {...props} />
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}

function Toggle({ name, label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between rounded-2xl bg-slate-50 p-4 text-sm font-black text-slate-700">
      {label}
      <input type="checkbox" name={name} checked={Boolean(checked)} onChange={onChange} className="h-5 w-5 accent-emerald-500" />
    </label>
  );
}

function UploadButton({ icon: Icon, label, active, onChange, accept = "image/*" }) {
  return (
    <label className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border border-dashed p-4 text-sm font-black transition ${active ? "border-cyan-300 bg-cyan-50 text-cyan-700" : "border-slate-200 bg-slate-50 text-slate-600 hover:border-cyan-300 hover:bg-cyan-50"}`}>
      <span className="flex items-center gap-2">
        <Icon />
        {active ? `${label} ready` : label}
      </span>
      <input type="file" accept={accept} className="hidden" onChange={(event) => onChange(event.target.files?.[0])} />
    </label>
  );
}

function Submit({ label, icon: Icon = LuSave }) {
  return (
    <button type="submit" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-4 text-sm font-black text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5">
      <Icon />
      {label}
    </button>
  );
}

function ActionButton({ label, tone, disabled = false, onClick }) {
  const styles = {
    emerald: "bg-emerald-600 text-white hover:bg-emerald-500",
    rose: "bg-rose-600 text-white hover:bg-rose-500",
    blue: "bg-blue-600 text-white hover:bg-blue-500",
    cyan: "bg-cyan-500 text-white hover:bg-cyan-600",
    slate: "bg-slate-950 text-white hover:bg-slate-800",
  };

  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`rounded-xl px-4 py-2 text-xs font-black transition disabled:cursor-not-allowed disabled:opacity-50 ${styles[tone] || styles.slate}`}>
      {label}
    </button>
  );
}

function StatusBadge({ status }) {
  const style =
    status === "APPROVED" || status === "ACCEPTED" || status === "COMPLETED" || status === "PAID"
      ? "bg-emerald-50 text-emerald-700"
      : status === "REJECTED" || status === "CANCELLED" || status === "REFUNDED"
        ? "bg-rose-50 text-rose-700"
        : status === "UNDER_REVIEW" || status === "IN_PROGRESS" || status === "ASSIGNED" || status === "PAYMENT_DUE"
          ? "bg-blue-50 text-blue-700"
          : "bg-amber-50 text-amber-700";

  return <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-black ${style}`}>{status || "PENDING"}</span>;
}

function Alert({ tone, children }) {
  const style = tone === "error" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700";
  return <div className={`rounded-2xl border px-4 py-3 text-sm font-black ${style}`}>{children}</div>;
}

function Empty({ label }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-bold text-slate-500">
      {label}
    </div>
  );
}

function toProfileForm(hospital) {
  return {
    ...blankProfile,
    ...Object.fromEntries(
      Object.keys(blankProfile).map((key) => [key, hospital[key] ?? blankProfile[key]])
    ),
  };
}

function profilePayload(form) {
  return {
    ...form,
    latitude: form.latitude === "" ? null : Number(form.latitude),
    longitude: form.longitude === "" ? null : Number(form.longitude),
    emergencyBeds: Number(form.emergencyBeds || 0),
    bedAvailability: Number(form.bedAvailability || 0),
    reviewsCount: Number(form.reviewsCount || 0),
    popularityScore: Number(form.popularityScore || 0),
    rating: Number(form.rating || 0),
    totalPatients: Number(form.totalPatients || 0),
  };
}

function formatAppointmentDate(date) {
  if (!date) return "Date pending";

  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function mergeCareRequest(current, incoming) {
  const exists = current.some((request) => request.id === incoming.id);
  if (!exists) return [incoming, ...current];
  return current.map((request) => (request.id === incoming.id ? incoming : request));
}
