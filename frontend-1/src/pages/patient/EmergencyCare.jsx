import { Link } from "react-router-dom";
import { LuAmbulance, LuClock3, LuHeartPulse, LuMapPin, LuPhoneCall, LuTriangleAlert } from "react-icons/lu";

const emergencyTypes = [
  "Chest pain or stroke symptoms",
  "Breathing difficulty",
  "Pregnancy emergency",
  "Severe injury or bleeding",
  "High fever in child or elderly patient",
  "Sudden unconsciousness",
];

export default function EmergencyCare() {
  return (
    <div className="space-y-6">
      <header className="rounded-lg bg-red-950 p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-red-200">
          <LuAmbulance />
          Emergency fast booking
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">
          Fast-track OP tokens for urgent care
        </h1>
        <p className="mt-3 max-w-3xl text-red-50">
          Mark appointments as high priority, send the hospital a clear symptom summary, and receive the earliest token estimate.
        </p>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <Metric icon={LuTriangleAlert} label="Priority model" value="HIGH / MEDIUM / NORMAL" />
        <Metric icon={LuClock3} label="High priority wait" value="5 mins estimate" />
        <Metric icon={LuHeartPulse} label="Queue behavior" value="Fast track token" />
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">When to use high priority</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {emergencyTypes.map((item) => (
              <div key={item} className="rounded-md bg-red-50 p-4 text-sm font-bold text-red-900">
                {item}
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            This workflow helps hospitals identify urgent OP cases, but it does not replace ambulance or emergency hotline support.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Start an emergency request</h2>
          <p className="mt-3 text-slate-600">
            Choose a hospital and doctor, then select <strong>High - emergency fast track</strong> in the booking form.
          </p>
          <div className="mt-5 grid gap-3">
            <Link to="/hospitals" className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
              <LuMapPin />
              Find nearest hospital
            </Link>
            <a href="tel:108" className="inline-flex items-center gap-2 rounded-md border border-red-200 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-50">
              <LuPhoneCall />
              Call emergency help: 108
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <Icon className="text-2xl text-red-700" />
      <p className="mt-4 text-sm font-semibold text-slate-500">{label}</p>
      <p className="mt-2 text-xl font-black text-slate-950">{value}</p>
    </div>
  );
}
