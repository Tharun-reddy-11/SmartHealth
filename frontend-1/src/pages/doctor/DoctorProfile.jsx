import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuCalendarClock,
  LuGraduationCap,
  LuHospital,
  LuStethoscope,
} from "react-icons/lu";

import BookAppointmentModal from "../../components/BookAppointmentModal";

import { getDoctorById } from "../../services/doctorService";

export default function DoctorProfile() {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const fetchDoctor = useCallback(async () => {
    try {
      const data = await getDoctorById(id);
      setDoctor(data);
    } catch (error) {
      console.log(error);
    }
  }, [id]);

  useEffect(() => {
    fetchDoctor();
  }, [fetchDoctor]);

  if (!doctor) {
    return (
      <div className="min-h-screen bg-[#f6f8fb] p-10 text-center text-slate-600">
        Loading doctor profile...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f6f8fb] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          to={`/hospital/${doctor.hospital?.id || ""}`}
          className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700"
        >
          <LuArrowLeft />
          Back to hospital
        </Link>

        <section className="mt-6 grid overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm md:grid-cols-[0.9fr_1.1fr]">
          <img
            src={doctor.imageUrl || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80"}
            alt={doctor.doctorName}
            className="h-full min-h-[420px] w-full object-cover"
          />

          <div className="p-6 md:p-10">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
              <LuStethoscope />
              {doctor.specialization}
            </p>

            <h1 className="mt-3 text-4xl font-black text-slate-950 md:text-5xl">
              {doctor.doctorName}
            </h1>

            <p className="mt-4 flex items-center gap-2 text-slate-600">
              <LuHospital className="text-emerald-700" />
              {doctor.hospital?.hospitalName || "SmartHealth Hospital"}
            </p>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <Info icon={LuGraduationCap} label="Qualification" value={doctor.qualification} />
              <Info icon={LuCalendarClock} label="Experience" value={`${doctor.experience} years`} />
              <Info icon={LuCalendarClock} label="Available days" value={doctor.availableDays} />
              <Info icon={LuCalendarClock} label="Timing" value={doctor.availableTime} />
            </div>

            <div className="mt-8 rounded-lg border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-sm font-bold text-emerald-700">Consultation fee</p>
              <p className="mt-1 text-3xl font-black text-emerald-800">
                Rs. {doctor.consultationFee}
              </p>
            </div>

            <button
              onClick={() => setShowModal(true)}
              className="mt-6 w-full rounded-md bg-slate-950 px-6 py-4 text-lg font-black text-white transition hover:bg-slate-800"
            >
              Book OP Appointment
            </button>
          </div>
        </section>
      </div>

      {showModal && (
        <BookAppointmentModal
          doctorId={doctor.id}
          closeModal={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-[#f6f8fb] p-4">
      <p className="flex items-center gap-2 text-sm font-bold text-slate-500">
        <Icon className="text-emerald-700" />
        {label}
      </p>
      <p className="mt-2 font-black text-slate-950">{value}</p>
    </div>
  );
}
