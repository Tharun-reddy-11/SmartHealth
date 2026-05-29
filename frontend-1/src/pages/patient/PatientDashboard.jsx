import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuBellRing,
  LuBed,
  LuCalendarPlus,
  LuCreditCard,
  LuDownload,
  LuFileText,
  LuHistory,
  LuIndianRupee,
  LuMapPin,
  LuNetwork,
  LuPill,
  LuRadioTower,
  LuShieldCheck,
  LuSiren,
  LuUsersRound,
} from "react-icons/lu";

import { getPatientAppointments } from "../../services/appointmentService";
import { getPatientCareRequests, payCareRequest } from "../../services/marketplaceService";
import { getPatientPrescriptions } from "../../services/prescriptionService";
import { connectCareRequestSocket } from "../../services/websocketService";
import { getCurrentUser } from "../../utils/auth";

export default function PatientDashboard() {
  const user = getCurrentUser();
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [careRequests, setCareRequests] = useState([]);
  const [liveEvent, setLiveEvent] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (user.id) {
      getPatientAppointments(user.id).then(setAppointments).catch(console.log);
      getPatientPrescriptions(user.id).then(setPrescriptions).catch(console.log);
      getPatientCareRequests(user.id).then(setCareRequests).catch(console.log);

      const disconnect = connectCareRequestSocket({
        patientId: user.id,
        onEvent: (event) => {
          if (event.careRequest) {
            setCareRequests((current) => mergeCareRequest(current, event.careRequest));
          }

          setLiveEvent(event);
        },
        onConnectionError: () => console.log("Patient dashboard care socket unavailable"),
      });
      const refreshTimer = setInterval(() => {
        getPatientCareRequests(user.id).then(setCareRequests).catch(console.log);
      }, 15000);

      return () => {
        disconnect();
        clearInterval(refreshTimer);
      };
    }

    return undefined;
  }, [user.id]);

  const nextAppointment = appointments[0];
  const pendingMedicines = prescriptions.filter((item) => !item.takenToday).length;
  const paymentDue = careRequests
    .filter((request) => request.billAmount && request.paymentStatus !== "PAID")
    .reduce((total, request) => total + Number(request.billAmount || 0), 0);
  const paidTotal = careRequests
    .filter((request) => request.paymentStatus === "PAID")
    .reduce((total, request) => total + Number(request.amountPaid || request.billAmount || 0), 0);

  const payBill = async (request) => {
    try {
      const updated = await payCareRequest(request.id, {
        amountPaid: request.billAmount,
        paymentMethod: "UPI / card demo",
      });
      setCareRequests((current) => mergeCareRequest(current, updated));
      setMessage(`Payment completed for request #${request.id}. Your hospital has been notified.`);
      setError("");
    } catch (paymentError) {
      setError(paymentError?.response?.data?.message || "Payment could not be completed.");
    }
  };

  return (
    <div className="space-y-8 text-slate-950">
      <header className="relative overflow-hidden rounded-[2rem] border border-cyan-100 bg-slate-950 p-6 text-white shadow-2xl shadow-cyan-900/10 md:p-8 lg:p-10">
        <img
          src="https://images.unsplash.com/photo-1530026405186-ed1f139313f8?auto=format&fit=crop&w=1800&q=80"
          alt="Patient care dashboard"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/88 to-emerald-950/70" />
        <div className="absolute -right-16 top-12 h-52 w-52 rounded-full bg-cyan-400/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-cyan-300">
              Patient dashboard
            </p>
            <h1 className="mt-3 text-3xl font-black md:text-5xl">
              Welcome, {user.name || "Patient"}
            </h1>
            <p className="mt-4 max-w-3xl text-base font-semibold leading-7 text-slate-200">
              Book OP appointments, track queue status, view health timeline, manage family profiles, and follow medicine reminders.
            </p>
          </div>
          <Link
            to="/hospitals"
            className="inline-flex w-fit items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 to-emerald-300 px-6 py-4 font-black text-slate-950 shadow-xl shadow-cyan-500/20 transition hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-cyan-500/30"
          >
            <LuCalendarPlus />
            Book New OP
          </Link>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Metric icon={LuCalendarPlus} label="Appointments" value={appointments.length} />
        <Metric icon={LuBellRing} label="Pending medicines" value={pendingMedicines} />
        <Metric icon={LuRadioTower} label="Live requests" value={careRequests.length} />
        <Metric icon={LuCreditCard} label="Payment due" value={`Rs. ${Math.round(paymentDue)}`} />
      </section>

      {message && (
        <section className="rounded-3xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-black text-emerald-800 shadow-lg shadow-emerald-100/50">
          {message}
        </section>
      )}
      {error && (
        <section className="rounded-3xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm font-black text-rose-700 shadow-lg shadow-rose-100/50">
          {error}
        </section>
      )}

      {liveEvent && (
        <section className="rounded-[2rem] border border-emerald-200 bg-gradient-to-br from-emerald-50 via-cyan-50 to-white p-6 shadow-xl shadow-emerald-100/50">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-800">
            <LuRadioTower />
            Latest hospital update
          </p>
          <h2 className="mt-2 text-xl font-black text-slate-950">{liveEvent.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{liveEvent.message}</p>
        </section>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.75rem] border border-cyan-100 bg-gradient-to-br from-cyan-50 to-white p-5 shadow-xl shadow-cyan-100/40 transition hover:-translate-y-1">
          <p className="text-sm font-black text-cyan-800">Hospital notifications</p>
          <p className="mt-2 text-3xl font-black text-slate-950">{careRequests.filter((request) => request.updatedAt).length}</p>
          <p className="mt-1 text-sm font-semibold text-cyan-800">Updates arrive when staff accept, upload bills, share reports, or receive payment.</p>
        </div>
        <div className="rounded-[1.75rem] border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5 shadow-xl shadow-emerald-100/40 transition hover:-translate-y-1">
          <p className="text-sm font-black text-emerald-800">Reports ready</p>
          <p className="mt-2 text-3xl font-black text-slate-950">{careRequests.filter((request) => request.reportImage || request.reportTitle).length}</p>
          <p className="mt-1 text-sm font-semibold text-emerald-800">Download reports directly from request cards.</p>
        </div>
        <div className="rounded-[1.75rem] border border-violet-100 bg-gradient-to-br from-violet-50 to-white p-5 shadow-xl shadow-violet-100/40 transition hover:-translate-y-1">
          <p className="text-sm font-black text-violet-800">Paid through SmartHealth</p>
          <p className="mt-2 text-3xl font-black text-slate-950">Rs. {Math.round(paidTotal)}</p>
          <p className="mt-1 text-sm font-semibold text-violet-800">Payment receipts stay linked to your care request.</p>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-[2rem] border border-cyan-100 bg-white/95 p-6 shadow-xl shadow-cyan-100/40">
          <h2 className="text-xl font-black text-slate-950">Next OP Status</h2>
          {nextAppointment ? (
            <div className="mt-5 rounded-3xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-5">
              <p className="text-sm font-bold text-emerald-700">
                Token #{nextAppointment.tokenNumber} - {nextAppointment.status}
              </p>
              <h3 className="mt-2 text-2xl font-black text-slate-950">
                {nextAppointment.doctor?.doctorName || "Doctor appointment"}
              </h3>
              <p className="mt-2 flex items-center gap-2 text-slate-600">
                <LuMapPin className="text-emerald-700" />
                {nextAppointment.doctor?.hospital?.hospitalName || "Hospital"}
              </p>
              <p className="mt-3 text-sm text-slate-600">
                {nextAppointment.appointmentDate} at {nextAppointment.slotTime}. Estimated wait: {nextAppointment.estimatedWaitingMinutes} minutes.
              </p>
            </div>
          ) : (
            <p className="mt-5 text-slate-600">
              No appointments yet. Start with hospital discovery.
            </p>
          )}
        </div>

        <div className="rounded-[2rem] border border-cyan-100 bg-white/95 p-6 shadow-xl shadow-cyan-100/40">
          <h2 className="text-xl font-black text-slate-950">Quick Actions</h2>
          <div className="mt-5 grid gap-3">
            <Action to="/patient/appointments" icon={LuCalendarPlus} label="My appointments" />
            <Action to="/patient/marketplace" icon={LuNetwork} label="Care marketplace" />
            <Action to="/patient/emergency" icon={LuSiren} label="Emergency fast booking" />
            <Action to="/patient/history" icon={LuHistory} label="Smart health timeline" />
            <Action to="/patient/medicines" icon={LuBellRing} label="Medicine reminders" />
            <Action to="/patient/family" icon={LuUsersRound} label="Family health accounts" />
            <Action to="/patient/insurance" icon={LuShieldCheck} label="Insurance wallet" />
            <Action to="/patient/pharmacy" icon={LuPill} label="Nearby pharmacies" />
          </div>
        </div>
      </section>

      <section className="rounded-[2rem] border border-cyan-100 bg-white/95 p-6 shadow-xl shadow-cyan-100/40">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h2 className="text-xl font-black text-slate-950">Live hospital requests</h2>
            <p className="mt-1 text-sm text-slate-500">
              Hospital acceptance, slots, beds, doctors, bills, and reports appear here.
            </p>
          </div>
          <Link
            to="/patient/marketplace"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800"
          >
            <LuNetwork />
            Open marketplace
          </Link>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {careRequests.slice(0, 4).map((request) => (
            <article key={request.id} className="rounded-3xl border border-slate-100 bg-gradient-to-br from-slate-50 to-white p-4 shadow-lg shadow-slate-200/50 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-black uppercase tracking-wide text-emerald-700">{request.requestType}</p>
                  <h3 className="mt-1 font-black text-slate-950">{request.hospital?.hospitalName || request.assignedPartnerName}</h3>
                </div>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-slate-700">{request.status}</span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-xs font-bold text-slate-600">
                <MiniInfo icon={LuBed} value={request.bedNumber || request.bedHoldCode || "Bed pending"} />
                <MiniInfo icon={LuIndianRupee} value={request.billAmount ? `Rs. ${request.billAmount} - ${request.paymentStatus || "PAYMENT_DUE"}` : "Bill pending"} />
                <MiniInfo icon={LuFileText} value={request.reportTitle || "Report pending"} />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {request.billAmount && request.paymentStatus !== "PAID" && (
                  <button
                    type="button"
                    onClick={() => payBill(request)}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-4 py-2 text-xs font-black text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5"
                  >
                    <LuCreditCard />
                    Pay bill
                  </button>
                )}
                {request.billImage && (
                  <a href={request.billImage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-cyan-200 bg-white px-4 py-2 text-xs font-black text-cyan-700 transition hover:bg-cyan-50">
                    <LuDownload />
                    Download bill
                  </a>
                )}
                {request.reportImage && (
                  <a href={request.reportImage} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2 text-xs font-black text-violet-700 transition hover:bg-violet-50">
                    <LuDownload />
                    Download report
                  </a>
                )}
                {request.paymentStatus === "PAID" && (
                  <span className="inline-flex items-center rounded-xl bg-emerald-50 px-4 py-2 text-xs font-black text-emerald-700">
                    Paid: {request.paymentReference || "SmartHealth receipt"}
                  </span>
                )}
              </div>
            </article>
          ))}
          {careRequests.length === 0 && (
            <p className="rounded-3xl border border-slate-100 bg-slate-50 p-5 text-sm font-semibold text-slate-600 md:col-span-2">
              No hospital marketplace requests yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-[1.75rem] border border-cyan-100 bg-white/95 p-5 shadow-xl shadow-cyan-100/40 transition hover:-translate-y-1 hover:shadow-2xl hover:shadow-cyan-100/60">
      <div className="flex items-center justify-between">
        <span className="text-sm font-bold text-slate-500">{label}</span>
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-50 to-cyan-50 text-emerald-700">
          <Icon className="text-xl" />
        </span>
      </div>
      <p className="mt-4 text-3xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function Action({ to, icon: Icon, label }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-lg hover:shadow-emerald-100/50"
    >
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-50 text-emerald-700 transition group-hover:bg-white">
        <Icon />
      </span>
      {label}
    </Link>
  );
}

function MiniInfo({ icon: Icon, value }) {
  return (
    <span className="flex min-h-16 items-center gap-2 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
      <Icon className="shrink-0 text-emerald-700" />
      {value}
    </span>
  );
}

function mergeCareRequest(current, incoming) {
  const exists = current.some((request) => request.id === incoming.id);

  if (!exists) {
    return [incoming, ...current];
  }

  return current.map((request) => (request.id === incoming.id ? incoming : request));
}
