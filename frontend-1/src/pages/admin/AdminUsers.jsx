import { useCallback, useEffect, useState } from "react";
import { LuTrash2, LuUsersRound } from "react-icons/lu";

import { deletePatient, getPatients } from "../../services/adminService";
import { getApiErrorMessage } from "../../utils/apiError";

export default function AdminUsers() {
  const [patients, setPatients] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchPatients = useCallback(async () => {
    try {
      setPatients(await getPatients());
      setError("");
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Could not load patient accounts."));
    }
  }, []);

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  const removePatient = async (patient) => {
    const confirmed = window.confirm(`Remove patient account ${patient.name || patient.email}?`);
    if (!confirmed) return;

    try {
      await deletePatient(patient.id);
      setMessage(`Patient ${patient.name || patient.email} removed.`);
      fetchPatients();
    } catch (removeError) {
      setError(getApiErrorMessage(removeError, "Could not remove patient account."));
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-gradient-to-r from-cyan-500 to-emerald-500 p-6 text-white shadow-xl shadow-cyan-500/20">
        <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-white/80">
          <LuUsersRound />
          Patient registry
        </p>
        <h1 className="mt-3 text-4xl font-black md:text-5xl">Manage SmartHealth users</h1>
        <p className="mt-4 max-w-2xl text-lg text-white/90">
          Review patient profiles and remove test or invalid accounts when needed.
        </p>
      </header>

      {message && <Notice tone="success">{message}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}

      <section className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-xl shadow-slate-200/60">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {patients.map((patient) => (
            <article key={patient.id} className="rounded-2xl bg-slate-50 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-black text-slate-950">{patient.name || "Patient"}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-600">{patient.email}</p>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    {patient.phone || "No phone"} | {patient.age || "-"} yrs | {patient.bloodGroup || "Blood pending"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removePatient(patient)}
                  title="Remove patient"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100"
                >
                  <LuTrash2 />
                </button>
              </div>
            </article>
          ))}
          {patients.length === 0 && <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm font-bold text-slate-500">No patients found.</div>}
        </div>
      </section>
    </div>
  );
}

function Notice({ tone, children }) {
  const style = tone === "error" ? "border-rose-200 bg-rose-50 text-rose-700" : "border-emerald-200 bg-emerald-50 text-emerald-700";
  return <div className={`rounded-2xl border px-4 py-3 text-sm font-black ${style}`}>{children}</div>;
}
