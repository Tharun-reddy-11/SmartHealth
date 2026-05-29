import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuActivity,
  LuBadgeCheck,
  LuBellRing,
  LuBuilding2,
  LuChartNoAxesColumnIncreasing,
  LuCircleX,
  LuClipboardCheck,
  LuCreditCard,
  LuFileText,
  LuIndianRupee,
  LuRadioTower,
  LuRefreshCcw,
  LuShieldCheck,
  LuTrash2,
  LuUsersRound,
} from "react-icons/lu";

import { deletePatient, getFinanceSummary, getPatients } from "../../services/adminService";
import { getDashboardAnalytics } from "../../services/analyticsService";
import {
  getAllCareRequests,
  getPartnerApplications,
  updatePartnerApplicationStatus,
} from "../../services/marketplaceService";
import { connectCareRequestSocket } from "../../services/websocketService";
import { getApiErrorMessage } from "../../utils/apiError";

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [applications, setApplications] = useState([]);
  const [patients, setPatients] = useState([]);
  const [careRequests, setCareRequests] = useState([]);
  const [finance, setFinance] = useState(null);
  const [liveEvents, setLiveEvents] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadOperations = useCallback(async () => {
    try {
      const [
        analyticsData,
        applicationData,
        patientData,
        requestData,
        financeData,
      ] = await Promise.all([
        getDashboardAnalytics(),
        getPartnerApplications(),
        getPatients(),
        getAllCareRequests(),
        getFinanceSummary(),
      ]);

      setAnalytics(analyticsData);
      setApplications(applicationData);
      setPatients(patientData);
      setCareRequests(requestData);
      setFinance(financeData);
      setError("");
    } catch (loadError) {
      setError(getApiErrorMessage(loadError, "Could not load admin operations data."));
    }
  }, []);

  useEffect(() => {
    loadOperations().catch(console.log);

    const disconnect = connectCareRequestSocket({
      admin: true,
      onEvent: (event) => {
        if (event.careRequest) {
          setCareRequests((current) => mergeCareRequest(current, event.careRequest));
        }

        setLiveEvents((current) => [event, ...current].slice(0, 6));
      },
      onConnectionError: () => console.log("Admin care request socket unavailable"),
    });
    const refreshTimer = setInterval(() => loadOperations().catch(console.log), 15000);

    return () => {
      disconnect();
      clearInterval(refreshTimer);
    };
  }, [loadOperations]);

  const waitingApplications = useMemo(
    () => applications.filter((item) => item.status === "SUBMITTED" || item.status === "UNDER_REVIEW"),
    [applications]
  );

  const emergencyRequests = useMemo(
    () => careRequests.filter((request) => request.priorityLevel === "HIGH"),
    [careRequests]
  );

  const setApplicationStatus = async (id, status) => {
    try {
      await updatePartnerApplicationStatus(id, status);
      setMessage(`Partner application #${id} moved to ${status}. Approved centers go live in discovery automatically.`);
      setError("");
      loadOperations().catch(console.log);
    } catch (statusError) {
      setError(getApiErrorMessage(statusError, `Could not update application #${id}.`));
    }
  };

  const removePatient = async (patient) => {
    const confirmed = window.confirm(`Remove patient account ${patient.name || patient.email}? This removes their patient-linked records from this development database.`);

    if (!confirmed) {
      return;
    }

    try {
      await deletePatient(patient.id);
      setMessage(`Patient ${patient.name || patient.email} removed.`);
      setError("");
      loadOperations().catch(console.log);
    } catch (removeError) {
      setError(getApiErrorMessage(removeError, "Could not remove patient account."));
    }
  };

  return (
    <div className="space-y-8">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-violet-950 to-cyan-900 p-6 text-white shadow-xl shadow-cyan-950/20">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1800&q=85')",
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        />
        <div className="relative">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-300">
            <LuShieldCheck />
            SmartHealth admin marketplace
          </p>
          <div className="mt-4 flex flex-col justify-between gap-5 xl:flex-row xl:items-end">
            <div>
              <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">
                Operations console for hospitals, patients, payments, and care routing
              </h1>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-200">
                Approve healthcare partners, monitor live care dispatch, manage patient accounts, and audit bills, reports, refunds, and emergency demand from one place.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/admin/doctors"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-fuchsia-400 px-5 py-3 font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-fuchsia-300"
              >
                <LuClipboardCheck />
                Doctor approvals
              </Link>
              <Link
                to="/admin/hospital-ops"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-5 py-3 font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-slate-200"
              >
                <LuBuilding2 />
                Hospital ops workspace
              </Link>
              <Link
                to="/admin/analytics"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-emerald-400 px-5 py-3 font-black text-slate-950 transition hover:-translate-y-0.5 hover:bg-emerald-300"
              >
                <LuChartNoAxesColumnIncreasing />
                Open analytics
              </Link>
            </div>
          </div>
        </div>
      </header>

      {message && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <Metric icon={LuUsersRound} label="Real patients" value={patients.length} tone="emerald" />
        <Metric icon={LuBuilding2} label="Partner approvals" value={waitingApplications.length} tone="amber" />
        <Metric icon={LuClipboardCheck} label="Care requests" value={careRequests.length} tone="blue" />
        <Metric icon={LuBellRing} label="High priority" value={emergencyRequests.length} tone="rose" />
        <Metric icon={LuIndianRupee} label="Total earnings" value={`Rs. ${Math.round(finance?.totalEarnings || finance?.totalPaid || 0)}`} tone="slate" />
      </section>

      <section className="grid gap-4 md:grid-cols-5">
        <StatPill icon={LuActivity} label="Appointments" value={analytics?.totalAppointments ?? "-"} />
        <StatPill icon={LuCreditCard} label="Pending bills" value={finance?.pendingBills ?? "-"} />
        <StatPill icon={LuIndianRupee} label="Pending payments" value={finance?.pendingPayments ?? "-"} />
        <StatPill icon={LuRefreshCcw} label="Refund queue" value={finance?.refundQueue ?? "-"} />
        <StatPill icon={LuFileText} label="Open routing" value={finance?.openRequests ?? "-"} />
      </section>

      {liveEvents.length > 0 && (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-800">
            <LuRadioTower />
            Live operations feed
          </p>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            {liveEvents.map((event) => (
              <div key={`${event.requestId}-${event.createdAt}`} className="rounded-md bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <p className="text-sm font-black text-slate-950">{event.title}</p>
                <p className="mt-1 text-sm text-slate-600">{event.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
        <Panel
          title="Hospital and center onboarding"
          subtitle="Approve verified hospitals, diagnostics, blood centers, medical stores, and ambulance networks."
        >
          <div className="space-y-3">
            {applications.map((application) => (
              <article key={application.id} className="rounded-lg border border-slate-100 bg-[#f6f8fb] p-4 transition hover:-translate-y-0.5 hover:shadow-md">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide text-emerald-700">{application.partnerType}</p>
                    <h3 className="mt-1 text-lg font-black text-slate-950">{application.organizationName}</h3>
                    <p className="mt-1 text-sm text-slate-600">{application.city} - {application.ownerName} - {application.phone}</p>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">{application.servicesOffered || application.departments}</p>
                  </div>
                  <StatusBadge status={application.status} />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <IconButton icon={LuBadgeCheck} label="Approve" onClick={() => setApplicationStatus(application.id, "APPROVED")} tone="emerald" />
                  <IconButton icon={LuActivity} label="Review" onClick={() => setApplicationStatus(application.id, "UNDER_REVIEW")} tone="slate" />
                  <IconButton icon={LuCircleX} label="Reject" onClick={() => setApplicationStatus(application.id, "REJECTED")} tone="rose" />
                </div>
              </article>
            ))}
            {applications.length === 0 && <Empty label="No partner applications yet." />}
          </div>
        </Panel>

        <Panel
          title="Patient account registry"
          subtitle="Manage patient registrations, contact details, health profile basics, and account removal."
        >
          <div className="max-h-[560px] space-y-3 overflow-y-auto pr-1">
            {patients.map((patient) => (
              <article key={patient.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-[#f6f8fb] p-4">
                <div>
                  <p className="font-black text-slate-950">{patient.name || "Patient"}</p>
                  <p className="mt-1 text-sm text-slate-600">{patient.email} - {patient.phone}</p>
                  <p className="mt-1 text-xs font-bold text-slate-500">
                    {patient.age || "-"} yrs | {patient.gender || "-"} | {patient.bloodGroup || "Blood group pending"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removePatient(patient)}
                  title="Remove patient"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-red-50 text-red-700 transition hover:bg-red-100"
                >
                  <LuTrash2 />
                </button>
              </article>
            ))}
            {patients.length === 0 && <Empty label="No real patients have registered yet." />}
          </div>
        </Panel>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.9fr]">
        <Panel
          title="Live care dispatch"
          subtitle="Requests from patient marketplace: OP, ambulance, blood, diagnostics, medicines, pregnancy care."
        >
          <div className="space-y-3">
            {careRequests.slice(0, 8).map((request) => (
              <article key={request.id} className="rounded-lg border border-slate-100 bg-[#f6f8fb] p-4">
                <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                  <div>
                    <p className="text-xs font-black uppercase tracking-wide text-emerald-700">
                      #{request.id} - {request.requestType} - {request.priorityLevel}
                    </p>
                    <h3 className="mt-1 font-black text-slate-950">
                      {request.patient?.name || "Patient"} to {request.hospital?.hospitalName || request.assignedPartnerName}
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">{request.patientCondition || request.notes}</p>
                    <p className="mt-2 text-xs font-bold text-slate-500">
                      Slot: {request.assignedSlot || "Pending"} | Bed: {request.bedNumber || request.bedHoldCode || "Pending"} | Bill: {request.billAmount ? `Rs. ${request.billAmount}` : "Pending"}
                    </p>
                  </div>
                  <StatusBadge status={request.status} />
                </div>
              </article>
            ))}
            {careRequests.length === 0 && <Empty label="No care marketplace requests yet." />}
          </div>
        </Panel>

        <Panel
          title="Payments and refunds"
          subtitle="Bill visibility is powered by hospital-uploaded care request amounts."
        >
          <div className="grid gap-3">
            <FinanceCard label="Total billed" value={`Rs. ${Math.round(finance?.totalBilled || 0)}`} detail="Uploaded by hospitals" />
            <FinanceCard label="Total earnings" value={`Rs. ${Math.round(finance?.totalEarnings || finance?.totalPaid || 0)}`} detail="Paid by patients" />
            <FinanceCard label="Completed care requests" value={finance?.completedRequests ?? "-"} detail="Ready for settlement reports" />
            <FinanceCard label="Open care requests" value={finance?.openRequests ?? "-"} detail="Still in routing or service flow" />
            <FinanceCard label="Pending bills" value={finance?.pendingBills ?? "-"} detail="Hospital must upload bill amount" />
            <FinanceCard label="Pending payments" value={finance?.pendingPayments ?? "-"} detail="Patient can pay after bill upload" />
            <FinanceCard label="Refund review queue" value={finance?.refundQueue ?? "-"} detail="Rejected/cancelled requests with bills" />
          </div>
        </Panel>
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value, tone }) {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    blue: "bg-blue-50 text-blue-700",
    rose: "bg-rose-50 text-rose-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-500">{label}</span>
        <span className={`grid h-10 w-10 place-items-center rounded-md ${colors[tone] || colors.emerald}`}>
          <Icon />
        </span>
      </div>
      <p className="mt-4 text-3xl font-black text-slate-950">{value}</p>
    </div>
  );
}

function StatPill({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 shadow-sm">
      <span className="flex items-center gap-2 text-sm font-bold text-slate-600">
        <Icon className="text-emerald-700" />
        {label}
      </span>
      <span className="font-black text-slate-950">{value}</span>
    </div>
  );
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-5">
        <h2 className="text-xl font-black text-slate-950">{title}</h2>
        <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
      </div>
      {children}
    </section>
  );
}

function StatusBadge({ status }) {
  const style =
    status === "APPROVED" || status === "ACCEPTED" || status === "COMPLETED"
      ? "bg-emerald-50 text-emerald-700"
      : status === "REJECTED" || status === "CANCELLED"
      ? "bg-red-50 text-red-700"
      : status === "UNDER_REVIEW" || status === "IN_PROGRESS" || status === "ASSIGNED"
      ? "bg-blue-50 text-blue-700"
      : "bg-amber-50 text-amber-700";

  return (
    <span className={`rounded-full px-3 py-1 text-xs font-black ${style}`}>
      {status}
    </span>
  );
}

function IconButton({ icon: Icon, label, onClick, tone }) {
  const style =
    tone === "emerald"
      ? "bg-emerald-600 text-white hover:bg-emerald-500"
      : tone === "rose"
      ? "bg-red-600 text-white hover:bg-red-500"
      : "bg-slate-950 text-white hover:bg-slate-800";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-black transition ${style}`}
    >
      <Icon />
      {label}
    </button>
  );
}

function FinanceCard({ label, value, detail }) {
  return (
    <div className="rounded-lg bg-[#f6f8fb] p-4">
      <p className="text-sm font-bold text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-black text-slate-950">{value}</p>
      <p className="mt-1 text-xs font-semibold text-slate-500">{detail}</p>
    </div>
  );
}

function Empty({ label }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-5 text-center text-sm font-bold text-slate-500">
      {label}
    </div>
  );
}

function mergeCareRequest(current, incoming) {
  const exists = current.some((request) => request.id === incoming.id);

  if (!exists) {
    return [incoming, ...current];
  }

  return current.map((request) => (request.id === incoming.id ? incoming : request));
}
