import { useState } from "react";
import { Link } from "react-router-dom";
import { LuAmbulance, LuBed, LuDroplets, LuMapPin, LuNavigation, LuStar, LuUsersRound } from "react-icons/lu";

import { getCurrentUser } from "../utils/auth";

const AIIMS_DELHI_IMAGE =
  "https://commons.wikimedia.org/wiki/Special:FilePath/AIIMS%20DELHI%20Building.jpg?width=1200";
const HOSPITAL_IMAGE_FALLBACK =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80";

function resolveHospitalImage(hospital) {
  if ((hospital.hospitalName || "").toLowerCase().includes("aiims delhi")) {
    return AIIMS_DELHI_IMAGE;
  }

  return hospital.imageUrl || HOSPITAL_IMAGE_FALLBACK;
}

export default function HospitalCard({ hospital }) {
  const user = getCurrentUser();
  const [imageSrc, setImageSrc] = useState(
    resolveHospitalImage(hospital)
  );
  const [primarySpecialty = "General care"] = (hospital.specialties || "").split(",");
  const isOpen = hospital.openNow ?? true;
  const openMap = () => {
    const query = hospital.latitude && hospital.longitude
      ? `${hospital.latitude},${hospital.longitude}`
      : `${hospital.hospitalName}, ${hospital.location}`;
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <article className="modern-card animate-fade-up group flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <div className="relative h-56 overflow-hidden">
        <img
          src={imageSrc}
          alt={hospital.hospitalName}
          onError={() => setImageSrc(HOSPITAL_IMAGE_FALLBACK)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
        <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-black uppercase text-slate-800 backdrop-blur">
          {hospital.centerType?.replace("_", " ") || "Hospital"}
        </div>
        <span className="absolute bottom-4 left-4 rounded-full bg-emerald-400 px-3 py-1 text-xs font-black text-slate-950">
          {primarySpecialty.trim()}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl font-black text-slate-950">
            {hospital.hospitalName}
          </h2>

          <span className="flex items-center gap-1 rounded-md bg-emerald-50 px-3 py-1 text-sm font-bold text-emerald-700">
            <LuStar />
            {hospital.rating}
          </span>
        </div>

        <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-500">
          <LuMapPin className="text-emerald-700" />
          {hospital.location}, {hospital.state || "India"}
        </p>

        <p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">
          {hospital.shortDescription || hospital.address}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs font-bold text-slate-600">
          <span className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2">
            <LuBed className="text-emerald-700" />
            {hospital.bedAvailability ?? hospital.emergencyBeds ?? 0} beds
          </span>
          <span className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2">
            <LuAmbulance className="text-emerald-700" />
            {hospital.ambulanceAvailable ? "Ambulance" : "No ambulance"}
          </span>
          <span className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2">
            <LuDroplets className="text-rose-600" />
            {hospital.bloodBankAvailable ? "Blood bank" : "No blood bank"}
          </span>
          <span className="flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2">
            <LuUsersRound className="text-emerald-700" />
            {hospital.availableDoctorsCount || 0} doctors
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className={`rounded-full px-3 py-1 ${isOpen ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
            {isOpen ? "Open now" : "Closed"}
          </span>
          {hospital.twentyFourSeven && (
            <span className="rounded-full bg-blue-50 px-3 py-1 text-blue-700">24/7</span>
          )}
          {hospital.icuAvailable && (
            <span className="rounded-full bg-rose-50 px-3 py-1 text-rose-700">ICU</span>
          )}
        </div>

        <div className="mt-auto pt-5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={openMap}
              title="Open map"
              className="grid h-10 w-10 place-items-center rounded-md border border-slate-200 text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
            >
              <LuNavigation />
            </button>
            <Link
              to={user.token ? `/hospital/${hospital.id}` : "/login"}
              onClick={() => {
                if (!user.token) {
                  window.alert("Please login as a patient to view hospital details, doctors, slots, and booking options.");
                }
              }}
              className="rounded-md bg-slate-950 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              View Details
            </Link>
            <Link
              to={user.token ? `/hospital/${hospital.id}` : "/login"}
              className="rounded-md border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:border-emerald-200 hover:text-emerald-700"
            >
              Book Appointment
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
