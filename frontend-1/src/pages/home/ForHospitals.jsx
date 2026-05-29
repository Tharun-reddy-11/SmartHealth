import { Link } from "react-router-dom";
import {
  LuBadgeCheck,
  LuBanknote,
  LuBed,
  LuBuilding2,
  LuCalendarClock,
  LuClipboardCheck,
  LuStethoscope,
  LuUsersRound,
} from "react-icons/lu";

const hospitalWorkflows = [
  ["Partner verification", "Submit clinical licenses, certificates, bank details, images, and service capacity.", LuBadgeCheck],
  ["Doctor management", "Add doctors, MBBS/MD certificates, specializations, availability, and fees.", LuStethoscope],
  ["OP request desk", "Receive patient requests, approve slots, allot tokens, and manage crowd status.", LuCalendarClock],
  ["Emergency readiness", "Expose beds, ambulance availability, ICU capacity, and high-priority routing.", LuBed],
  ["Billing and records", "Upload bills, prescriptions, reports, discharge summaries, and patient amount details.", LuClipboardCheck],
  ["Settlements", "Track payments, payouts, refunds, commissions, and hospital partner performance.", LuBanknote],
];

export default function ForHospitals() {
  return (
    <div className="bg-[#f6f8fb]">
      <section
        className="bg-cover bg-center px-4 py-24 text-white md:px-8"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(2,6,23,0.90), rgba(2,6,23,0.55)), url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?auto=format&fit=crop&w=1800&q=85')",
        }}
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-300">
            For hospitals and care partners
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black leading-tight md:text-7xl">
            Run OP, emergency, doctors, reports, and billing from one dashboard
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-200">
            SmartHealth helps hospitals, diagnostics, blood centers, pharmacies, and ambulance networks become discoverable and operationally connected.
          </p>
          <Link to="/partner-with-us" className="mt-8 inline-flex rounded-md bg-emerald-500 px-7 py-4 text-lg font-black text-slate-950 transition hover:bg-emerald-400">
            Register your center
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {hospitalWorkflows.map(([title, text, Icon]) => (
            <article key={title} className="modern-card animate-fade-up rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
              <Icon className="text-4xl text-emerald-700" />
              <h2 className="mt-5 text-xl font-black text-slate-950">{title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{text}</p>
            </article>
          ))}
        </div>

        <div className="mt-10 rounded-lg bg-slate-950 p-8 text-white">
          <div className="grid gap-6 md:grid-cols-3">
            <Stat icon={LuBuilding2} value="20+" label="Seeded care partners" />
            <Stat icon={LuUsersRound} value="4 sides" label="Patient, hospital, ambulance, admin" />
            <Stat icon={LuBed} value="24/7" label="Emergency readiness model" />
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, value, label }) {
  return (
    <div>
      <Icon className="text-3xl text-emerald-300" />
      <p className="mt-4 text-4xl font-black">{value}</p>
      <p className="mt-1 text-slate-300">{label}</p>
    </div>
  );
}
