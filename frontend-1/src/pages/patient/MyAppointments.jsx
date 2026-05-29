import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuCalendarClock, LuMapPin, LuPlus } from "react-icons/lu";

import LiveQueueStatus
from "../../components/LiveQueueStatus";

import {
  getPatientAppointments
} from "../../services/appointmentService";
import { getCurrentUser } from "../../utils/auth";

export default function MyAppointments() {

  const user = getCurrentUser();

  const [appointments, setAppointments] =
    useState([]);

  const fetchAppointments = useCallback(async () => {

    try {

      if (!user.id) {
        return;
      }

      const data =
        await getPatientAppointments(user.id);

      setAppointments(data);

    } catch (error) {

      console.log(error);
    }
  }, [user.id]);

  useEffect(() => {

    fetchAppointments();

  }, [fetchAppointments]);

  return (

    <div className="space-y-6">

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
            OP bookings
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">
            My appointments
          </h1>
        </div>
        <Link
          to="/hospitals"
          className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <LuPlus />
          Book OP
        </Link>
      </div>

      <div className="space-y-4">

        {appointments.map((appointment) => (

          <div
            key={appointment.id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">

              <div>
                <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
                  <LuCalendarClock />
                  {appointment.appointmentDate} at {appointment.slotTime}
                </p>
                <h2 className="mt-2 text-2xl font-black text-slate-950">
                  Token #{appointment.tokenNumber}
                </h2>
                <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                  <LuMapPin className="text-emerald-700" />
                  {appointment.doctor?.hospital?.hospitalName || "Hospital"} - {appointment.doctor?.doctorName || "Doctor"}
                </p>
              </div>

              <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">

                {appointment.status}

              </span>

            </div>

            <div className="mt-5 grid gap-3 md:grid-cols-3">
              <Info label="Queue position" value={appointment.queuePosition} />
              <Info label="Estimated wait" value={`${appointment.estimatedWaitingMinutes} mins`} />
              <Info label="Priority" value={appointment.priorityLevel} />
            </div>

            {/* Live Queue Status */}

            <div className="mt-5">

              <LiveQueueStatus
                appointmentId={appointment.id}
              />

            </div>

          </div>
        ))}

      </div>

      {appointments.length === 0 && (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
          No appointments yet.
        </div>
      )}

    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-md bg-[#f6f8fb] p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 font-black text-slate-950">{value}</p>
    </div>
  );
}
