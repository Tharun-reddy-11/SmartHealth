import { useCallback, useEffect, useMemo, useState } from "react";

import { Link, useParams } from "react-router-dom";
import {
  LuAmbulance,
  LuArrowLeft,
  LuCalendarClock,
  LuMapPin,
  LuSearch,
  LuSend,
  LuShieldCheck,
  LuStar,
  LuUsersRound,
} from "react-icons/lu";

import axiosInstance from "../../api/axios";

import {
  getDepartmentsByHospital
} from "../../services/departmentService";

import {
  getDoctorsByDepartment,
  getDoctorsByHospital
} from "../../services/doctorService";

import DoctorCard from "../../components/DoctorCard";
import { createCareRequest } from "../../services/marketplaceService";
import { getCurrentUser, getDashboardPath } from "../../utils/auth";

const requestTypes = [
  ["OP_BOOKING", "Book OP", "NORMAL"],
  ["AMBULANCE", "Emergency ambulance", "HIGH"],
  ["DIAGNOSTIC_TEST", "Book diagnostics", "NORMAL"],
  ["BLOOD_REQUEST", "Request blood", "HIGH"],
  ["MEDICINE_DELIVERY", "Medicine support", "NORMAL"],
  ["PREGNANCY_SUPPORT", "Pregnancy care", "MEDIUM"],
];

const initialRequest = {
  requestType: "OP_BOOKING",
  pickupLocation: "",
  preferredTime: "ASAP",
  patientCondition: "",
  notes: "",
};

const AIIMS_DELHI_IMAGE =
  "https://commons.wikimedia.org/wiki/Special:FilePath/AIIMS%20DELHI%20Building.jpg?width=1200";
const HOSPITAL_IMAGE_FALLBACK =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80";

function resolveHospitalImage(hospital) {
  if ((hospital?.hospitalName || "").toLowerCase().includes("aiims delhi")) {
    return AIIMS_DELHI_IMAGE;
  }

  return hospital?.imageUrl || HOSPITAL_IMAGE_FALLBACK;
}

export default function HospitalDetails() {
  const { id } = useParams();
  const user = getCurrentUser();
  const [hospital, setHospital] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [activeDepartment, setActiveDepartment] = useState("ALL");
  const [search, setSearch] = useState("");
  const [requestForm, setRequestForm] = useState(initialRequest);
  const [requestMessage, setRequestMessage] = useState("");

  const fetchHospital = useCallback(async () => {
    try {
      const response = await axiosInstance.get(
        `/hospitals/${id}`
      );
      setHospital(response.data);
    } catch (error) {
      console.log(error);
    }
  }, [id]);

  const fetchDepartments = useCallback(async () => {
    try {
      const data = await getDepartmentsByHospital(id);
      setDepartments(data);
    } catch (error) {
      console.log(error);
    }
  }, [id]);

  const fetchDoctors = useCallback(async () => {
    try {
      const data = await getDoctorsByHospital(id);
      setDoctors(data);
    } catch (error) {
      console.log(error);
    }
  }, [id]);

  useEffect(() => {
    fetchHospital();
    fetchDepartments();
    fetchDoctors();
  }, [fetchDepartments, fetchDoctors, fetchHospital]);

  const selectDepartment = async (departmentId) => {
    setActiveDepartment(departmentId);

    if (departmentId === "ALL") {
      fetchDoctors();
      return;
    }

    try {
      const data = await getDoctorsByDepartment(departmentId);
      setDoctors(data);
    } catch (error) {
      console.log(error);
    }
  };

  const filteredDoctors = useMemo(
    () =>
      doctors.filter((doctor) =>
        `${doctor.doctorName} ${doctor.specialization}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [doctors, search]
  );

  const updateRequestForm = (event) => {
    setRequestForm({ ...requestForm, [event.target.name]: event.target.value });
  };

  const submitHospitalRequest = async (event) => {
    event.preventDefault();
    setRequestMessage("");

    const selectedType = requestTypes.find(([type]) => type === requestForm.requestType);

    const careRequest = await createCareRequest({
      patientId: user.id,
      hospitalId: Number(id),
      requestType: requestForm.requestType,
      priorityLevel: selectedType?.[2] || "NORMAL",
      pickupLocation: requestForm.pickupLocation,
      destination: hospital.hospitalName,
      city: hospital.location,
      preferredTime: requestForm.preferredTime,
      patientCondition: requestForm.patientCondition,
      notes: requestForm.notes,
    });

    setRequestMessage(`Request #${careRequest.id} sent to ${hospital.hospitalName}. The hospital can now accept/reject, assign slot, hold bed, upload bill, and share reports.`);
    setRequestForm(initialRequest);
  };

  if (!hospital) {
    return (
      <div className="min-h-screen bg-[#f6f8fb] px-4 py-10 text-center text-slate-600">
        Loading hospital...
      </div>
    );
  }

  const heroImage = resolveHospitalImage(hospital);

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <section
        className="relative min-h-[48vh] bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(8,20,28,0.84), rgba(8,20,28,0.36)), url('${heroImage}')`,
        }}
      >
        <div className="mx-auto flex min-h-[48vh] max-w-7xl flex-col justify-end px-4 py-10 text-white md:px-8">
          <div className="mb-8 flex flex-wrap gap-3">
            <Link
              to="/hospitals"
              className="inline-flex w-fit items-center gap-2 rounded-md border border-white/30 px-4 py-2 text-sm font-bold transition hover:bg-white/10"
            >
              <LuArrowLeft />
              Back to hospitals
            </Link>
            {user.role === "ROLE_USER" && (
              <Link
                to="/patient/dashboard"
                className="inline-flex w-fit items-center gap-2 rounded-md bg-white px-4 py-2 text-sm font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-cyan-100"
              >
                <LuArrowLeft />
                Patient dashboard
              </Link>
            )}
          </div>

          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-200">
            <LuMapPin />
            {hospital.location}
          </p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black md:text-6xl">
            {hospital.hospitalName}
          </h1>
          <p className="mt-4 max-w-2xl text-slate-100">
            {hospital.address}
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <span className="flex items-center gap-2 rounded-md bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
              <LuStar />
              {hospital.rating} rating
            </span>
            <span className="flex items-center gap-2 rounded-md bg-white/15 px-4 py-2 text-sm font-bold backdrop-blur">
              <LuUsersRound />
              {hospital.crowdStatus} crowd
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 py-10 md:px-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-700">
            <LuShieldCheck />
            Verified care center
          </p>
          <h2 className="mt-3 text-3xl font-black text-slate-950">Request care from this hospital</h2>
          <p className="mt-3 leading-7 text-slate-600">
            Send OP, ambulance, blood, diagnostics, medicine, or pregnancy support requests directly to this selected center. The hospital operations dashboard receives it immediately.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Info icon={LuCalendarClock} label="Crowd status" value={`${hospital.crowdStatus || "LOW"} crowd`} />
            <Info icon={LuAmbulance} label="Emergency beds" value={`${hospital.emergencyBeds || 0} available`} />
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          {user.token && user.role === "ROLE_USER" ? (
            <form onSubmit={submitHospitalRequest}>
              {requestMessage && (
                <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
                  <p>{requestMessage}</p>
                  <Link
                    to="/patient/dashboard"
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
                  >
                    <LuArrowLeft />
                    Back to patient dashboard
                  </Link>
                </div>
              )}
              <div className="grid gap-3 md:grid-cols-2">
                <select
                  name="requestType"
                  value={requestForm.requestType}
                  onChange={updateRequestForm}
                  className="w-full rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  required
                >
                  {requestTypes.map(([type, label]) => (
                    <option key={type} value={type}>{label}</option>
                  ))}
                </select>
                <input
                  name="preferredTime"
                  value={requestForm.preferredTime}
                  onChange={updateRequestForm}
                  placeholder="Preferred time"
                  className="w-full rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  required
                />
                <input
                  name="pickupLocation"
                  value={requestForm.pickupLocation}
                  onChange={updateRequestForm}
                  placeholder="Patient pickup / address"
                  className="w-full rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 md:col-span-2"
                  required
                />
              </div>
              <textarea
                name="patientCondition"
                value={requestForm.patientCondition}
                onChange={updateRequestForm}
                placeholder="Symptoms, condition, blood group, pregnancy week, medicine/test requirement..."
                className="mt-3 w-full rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                rows="4"
                required
              />
              <textarea
                name="notes"
                value={requestForm.notes}
                onChange={updateRequestForm}
                placeholder="Additional notes for hospital staff"
                className="mt-3 w-full rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                rows="3"
              />
              <button className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-slate-950 px-5 py-4 font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg">
                <LuSend />
                Send request to this hospital
              </button>
            </form>
          ) : user.token ? (
            <div className="grid h-full place-items-center rounded-lg bg-gradient-to-br from-cyan-50 to-emerald-50 p-8 text-center">
              <div>
                <p className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white text-2xl text-cyan-700 shadow">
                  <LuShieldCheck />
                </p>
                <h3 className="mt-5 text-2xl font-black text-slate-950">This is a patient request form</h3>
                <p className="mt-3 text-slate-600">
                  Hospital and admin accounts can review this public center profile, but care requests must be created from a patient account.
                </p>
                <Link
                  to={getDashboardPath(user.role)}
                  className="mt-6 inline-flex rounded-md bg-slate-950 px-5 py-3 font-black text-white transition hover:bg-slate-800"
                >
                  Open my workspace
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid h-full place-items-center rounded-lg bg-[#f6f8fb] p-8 text-center">
              <div>
                <h3 className="text-2xl font-black text-slate-950">Login as patient to request care</h3>
                <p className="mt-3 text-slate-600">
                  Patient requests are linked to your medical profile so hospitals can assign slots, beds, bills, and reports safely.
                </p>
                <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                  <Link to="/login" className="rounded-md bg-slate-950 px-5 py-3 font-black text-white transition hover:bg-slate-800">Login</Link>
                  <Link to="/register" className="rounded-md border border-slate-200 bg-white px-5 py-3 font-black text-slate-950 transition hover:border-emerald-300 hover:text-emerald-700">Register</Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-10 md:px-8">
        <div className="mb-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Info icon={LuAmbulance} label="Ambulance" value={hospital.ambulanceAvailable ? "Available" : "Not available"} />
          <Info icon={LuShieldCheck} label="ICU availability" value={hospital.icuAvailable ? "Available" : "Not available"} />
          <Info icon={LuUsersRound} label="Doctors count" value={hospital.availableDoctorsCount || 0} />
          <Info icon={LuCalendarClock} label="Working hours" value={hospital.operatingHours || "N/A"} />
        </div>

        <div className="mb-8 grid gap-5 lg:grid-cols-2">
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-black text-slate-950">About hospital</h3>
            <p className="mt-3 leading-7 text-slate-600">{hospital.shortDescription || hospital.services || "Details will be updated soon."}</p>
            <p className="mt-4 text-sm font-semibold text-slate-600">
              Departments: {hospital.specialties || "General medicine"}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-600">
              Services: {hospital.services || "OP and patient services"}
            </p>
          </article>
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-black text-slate-950">Contact information</h3>
            <div className="mt-3 space-y-2 text-sm text-slate-600">
              <p><span className="font-bold text-slate-900">Address:</span> {hospital.address}</p>
              <p><span className="font-bold text-slate-900">City/State:</span> {hospital.location}, {hospital.state || "India"}</p>
              <p><span className="font-bold text-slate-900">Phone:</span> {hospital.phone || "N/A"}</p>
              <p><span className="font-bold text-slate-900">Emergency contact:</span> {hospital.emergencyContact || hospital.phone || "N/A"}</p>
              <p><span className="font-bold text-slate-900">Email:</span> {hospital.email || "N/A"}</p>
              <p><span className="font-bold text-slate-900">Blood groups:</span> {hospital.bloodGroupsAvailable || "On request"}</p>
            </div>
          </article>
        </div>

        <div className="mb-8 grid gap-5 lg:grid-cols-2">
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-black text-slate-950">Location map</h3>
            <iframe
              title="Hospital location map"
              className="mt-4 h-72 w-full rounded-md border border-slate-200"
              loading="lazy"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                hospital.latitude && hospital.longitude
                  ? `${hospital.latitude},${hospital.longitude}`
                  : `${hospital.hospitalName}, ${hospital.location}`
              )}&z=14&output=embed`}
            />
          </article>
          <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <h3 className="text-xl font-black text-slate-950">Gallery</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {(hospital.galleryImages ? hospital.galleryImages.split(",") : [heroImage]).slice(0, 4).map((image) => (
                <img
                  key={image}
                  src={image || heroImage}
                  alt={`${hospital.hospitalName} gallery`}
                  onError={(event) => {
                    event.currentTarget.src = HOSPITAL_IMAGE_FALLBACK;
                  }}
                  className="h-32 w-full rounded-md border border-slate-200 object-cover"
                />
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-600">
              Reviews: {hospital.reviewsCount || 0} | Rating: {hospital.rating || "N/A"}
            </p>
          </article>
        </div>

        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
              Departments and doctors
            </p>
            <h2 className="mt-2 text-3xl font-black text-slate-950">
              Select your problem department
            </h2>
          </div>
          <div className="relative w-full md:max-w-sm">
            <LuSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search doctor or speciality..."
              className="w-full rounded-md border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
          </div>
        </div>

        <div className="mt-6 flex gap-3 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => selectDepartment("ALL")}
            className={`shrink-0 rounded-md px-5 py-3 text-sm font-bold transition ${activeDepartment === "ALL" ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:text-emerald-700"}`}
          >
            All Doctors
          </button>

          {departments.map((department) => (
            <button
              key={department.id}
              type="button"
              onClick={() => selectDepartment(department.id)}
              className={`shrink-0 rounded-md px-5 py-3 text-sm font-bold transition ${activeDepartment === department.id ? "bg-slate-950 text-white" : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-200 hover:text-emerald-700"}`}
            >
              {department.departmentName}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredDoctors.map((doctor) => (
            <DoctorCard
              key={doctor.id}
              doctor={doctor}
            />
          ))}
        </div>

        {filteredDoctors.length === 0 && (
          <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
            No doctors found for this department.
          </div>
        )}
      </section>
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="rounded-md bg-[#f6f8fb] p-4">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-500">
        <Icon className="text-emerald-700" />
        {label}
      </p>
      <p className="mt-2 font-black text-slate-950">{value}</p>
    </div>
  );
}
