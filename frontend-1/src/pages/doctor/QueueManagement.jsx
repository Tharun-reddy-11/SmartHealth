import { useCallback, useEffect, useState } from "react";
import { LuListOrdered, LuSkipForward } from "react-icons/lu";

import axiosInstance from "../../api/axios";
import { getDoctorAppointments } from "../../services/appointmentService";

export default function QueueManagement() {
  const [appointments, setAppointments] = useState([]);
  const [message, setMessage] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  const fetchAppointments = useCallback(async () => {
    getDoctorAppointments(1, today).then(setAppointments).catch(console.log);
  }, [today]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const moveQueue = async () => {
    try {
      await axiosInstance.post(
        "/queue/move/1"
      );
      setMessage("Queue moved forward and patient live status was updated.");
      fetchAppointments();
    } catch (error) {
      console.log(error);
      setMessage("Unable to move queue.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
          <LuListOrdered />
          Live queue
        </p>
        <h1 className="mt-2 text-3xl font-black text-slate-950">
          Queue management
        </h1>
        <p className="mt-3 text-slate-600">
          Move today&apos;s OP queue forward and broadcast live token changes to patients.
        </p>
        <button
          onClick={moveQueue}
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-slate-950 px-6 py-4 font-black text-white transition hover:bg-slate-800"
        >
          <LuSkipForward />
          Call Next Patient
        </button>
      </header>

      {message && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-4">
        {appointments.map((appointment) => (
          <div
            key={appointment.id}
            className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 bg-white p-5 shadow-sm md:flex-row md:items-center"
          >
            <div>
              <p className="text-sm font-bold text-emerald-700">
                Token #{appointment.tokenNumber}
              </p>
              <h2 className="mt-1 text-xl font-black text-slate-950">
                {appointment.patient?.name || "Patient"}
              </h2>
              <p className="text-sm text-slate-600">
                Queue position {appointment.queuePosition} - estimated {appointment.estimatedWaitingMinutes} mins
              </p>
            </div>
            <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-black text-slate-700">
              {appointment.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
