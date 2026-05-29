import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuClipboardPlus,
  LuFilePenLine,
  LuListOrdered,
  LuStethoscope,
} from "react-icons/lu";

import { getDoctorAppointments } from "../../services/appointmentService";

export default function DoctorDashboard() {
  const [appointments, setAppointments] = useState([]);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    getDoctorAppointments(1, today).then(setAppointments).catch(console.log);
  }, [today]);

  return (
    <div className="space-y-8">
      <header className="rounded-lg bg-slate-950 p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-300">
          <LuStethoscope />
          Doctor workspace
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">
          Today&apos;s OP queue and patient care tools
        </h1>
        <p className="mt-3 max-w-3xl text-slate-200">
          Review booked OP patients, add medical records, create digital prescriptions, and move the queue forward.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <Metric label="Today appointments" value={appointments.length} />
        <Metric label="High priority" value={appointments.filter((item) => item.priorityLevel === "HIGH").length} />
        <Metric label="Pending" value={appointments.filter((item) => item.status === "PENDING").length} />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Today&apos;s queue</h2>
          <div className="mt-5 space-y-3">
            {appointments.map((appointment) => (
              <div
                key={appointment.id}
                className="flex flex-col justify-between gap-3 rounded-md bg-[#f6f8fb] p-4 md:flex-row md:items-center"
              >
                <div>
                  <p className="text-sm font-bold text-emerald-700">
                    Token #{appointment.tokenNumber} - {appointment.priorityLevel}
                  </p>
                  <p className="mt-1 font-black text-slate-950">
                    {appointment.patient?.name || "Patient"}
                  </p>
                  <p className="text-sm text-slate-600">
                    {appointment.symptoms}
                  </p>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-600">
                  {appointment.status}
                </span>
              </div>
            ))}
            {appointments.length === 0 && (
              <p className="text-slate-600">No appointments for today.</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Care actions</h2>
          <div className="mt-5 grid gap-3">
            <Action to="/doctor/queue" icon={LuListOrdered} label="Manage live queue" />
            <Action to="/doctor/add-record" icon={LuFilePenLine} label="Add medical record" />
            <Action to="/doctor/add-prescription" icon={LuClipboardPlus} label="Add prescription" />
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-4 text-3xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function Action({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-md border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:border-emerald-200 hover:text-emerald-700"
    >
      <Icon />
      {label}
    </Link>
  );
}
