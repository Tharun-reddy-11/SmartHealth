import { useCallback, useEffect, useMemo, useState } from "react";
import { LuBadgeCheck, LuCircleX, LuRefreshCcw, LuShieldCheck, LuStethoscope } from "react-icons/lu";

import { getDoctorsForReview, reviewDoctor } from "../../services/doctorService";
import { getApiErrorMessage } from "../../utils/apiError";

export default function AdminDoctorApprovals() {
  const [doctors, setDoctors] = useState([]);
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchDoctors = useCallback(async () => {
    try {
      const data = await getDoctorsForReview();
      setDoctors(data || []);
      setError("");
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Could not load doctor approval queue."));
    }
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  const pending = useMemo(
    () => doctors.filter((doctor) => doctor.approvalStatus === "PENDING"),
    [doctors]
  );

  const completed = useMemo(
    () => doctors.filter((doctor) => doctor.approvalStatus !== "PENDING"),
    [doctors]
  );

  const setStatus = async (doctor, status) => {
    try {
      await reviewDoctor(doctor.id, {
        status,
        reviewNotes: notes[doctor.id] || `${status === "APPROVED" ? "Verified" : "Rejected"} by SmartHealth admin.`,
      });
      setMessage(`${doctor.doctorName} moved to ${status}.`);
      setError("");
      fetchDoctors();
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, "Could not update doctor approval."));
    }
  };

  return (
    <div className="space-y-6">
      <header className="overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 p-6 text-white shadow-xl shadow-fuchsia-500/20">
        <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-white/80">
          <LuShieldCheck />
          Doctor verification
        </p>
        <h1 className="mt-3 text-4xl font-black md:text-5xl">Approve hospital-submitted doctors</h1>
        <p className="mt-4 max-w-3xl text-lg leading-8 text-white/90">
          Hospitals submit doctor profiles and certificates. Admin verifies registration details before doctors become visible for OP booking.
        </p>
      </header>

      {message && <Notice tone="success">{message}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <section className="grid gap-4 md:grid-cols-3">
        <Metric label="Pending review" value={pending.length} />
        <Metric label="Approved doctors" value={doctors.filter((doctor) => doctor.approvalStatus === "APPROVED").length} />
        <Metric label="Rejected doctors" value={doctors.filter((doctor) => doctor.approvalStatus === "REJECTED").length} />
      </section>

      <section className="rounded-3xl border border-violet-100 bg-white p-5 shadow-xl shadow-slate-200/60">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-2 text-2xl font-black text-slate-950">
              <LuStethoscope className="text-violet-600" />
              Pending certificate checks
            </h2>
            <p className="text-sm font-semibold text-slate-500">
              Approving a doctor makes the profile visible to patients and hospital assignment screens.
            </p>
          </div>
          <button type="button" onClick={fetchDoctors} className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-black text-white">
            <LuRefreshCcw />
            Refresh
          </button>
        </div>

        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          {pending.map((doctor) => (
            <DoctorReviewCard
              key={doctor.id}
              doctor={doctor}
              notes={notes[doctor.id] || ""}
              onNotes={(value) => setNotes((current) => ({ ...current, [doctor.id]: value }))}
              onApprove={() => setStatus(doctor, "APPROVED")}
              onReject={() => setStatus(doctor, "REJECTED")}
            />
          ))}
          {pending.length === 0 && <Empty label="No doctors are waiting for approval." />}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl shadow-slate-200/60">
        <h2 className="text-2xl font-black text-slate-950">Reviewed doctors</h2>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {completed.map((doctor) => (
            <article key={doctor.id} className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-slate-950">{doctor.doctorName}</p>
                  <p className="mt-1 text-sm font-bold text-slate-600">{doctor.hospital?.hospitalName || "Hospital"} - {doctor.specialization}</p>
                  {doctor.reviewNotes && <p className="mt-2 text-xs font-semibold text-slate-500">{doctor.reviewNotes}</p>}
                </div>
                <Status status={doctor.approvalStatus} />
              </div>
            </article>
          ))}
          {completed.length === 0 && <Empty label="No reviewed doctors yet." />}
        </div>
      </section>
    </div>
  );
}

function DoctorReviewCard({ doctor, notes, onNotes, onApprove, onReject }) {
  return (
    <article className="rounded-3xl border border-violet-100 bg-gradient-to-br from-white to-violet-50 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-violet-700">{doctor.specialization}</p>
          <h3 className="mt-1 text-xl font-black text-slate-950">{doctor.doctorName}</h3>
          <p className="mt-2 text-sm font-semibold text-slate-600">{doctor.hospital?.hospitalName || "Hospital"} | {doctor.qualification}</p>
          <p className="mt-1 text-sm text-slate-500">{doctor.experience || 0} years | Rs. {doctor.consultationFee || "Pending"} OP fee</p>
        </div>
        <Status status={doctor.approvalStatus} />
      </div>
      <div className="mt-4 rounded-2xl bg-white p-4 text-sm leading-6 text-slate-600">
        <p className="font-black text-slate-900">Certificate details</p>
        <p className="mt-1">{doctor.certificateDetails || "No certificate details submitted."}</p>
        {doctor.certificateUrl && (
          <a href={doctor.certificateUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block font-black text-violet-700">
            Open certificate
          </a>
        )}
      </div>
      <textarea
        value={notes}
        onChange={(event) => onNotes(event.target.value)}
        placeholder="Admin verification notes"
        className="mt-4 min-h-24 w-full rounded-2xl border border-violet-100 bg-white p-3 text-sm outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <button type="button" onClick={onApprove} className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2 text-sm font-black text-white">
          <LuBadgeCheck />
          Approve
        </button>
        <button type="button" onClick={onReject} className="inline-flex items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-sm font-black text-white">
          <LuCircleX />
          Reject
        </button>
      </div>
    </article>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-3xl border border-white bg-white p-5 shadow-xl shadow-slate-200/60">
      <p className="text-sm font-black text-slate-500">{label}</p>
      <p className="mt-4 text-4xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function Status({ status }) {
  const style =
    status === "APPROVED"
      ? "bg-emerald-50 text-emerald-700"
      : status === "REJECTED"
        ? "bg-rose-50 text-rose-700"
        : "bg-amber-50 text-amber-700";

  return <span className={`rounded-full px-3 py-1 text-xs font-black ${style}`}>{status || "PENDING"}</span>;
}

function Notice({ tone, children }) {
  const style = tone === "error" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700";
  return <div className={`rounded-2xl border px-4 py-3 text-sm font-black ${style}`}>{children}</div>;
}

function Empty({ label }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-bold text-slate-500">{label}</div>;
}
