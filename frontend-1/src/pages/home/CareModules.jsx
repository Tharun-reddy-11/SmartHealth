import {
  LuAmbulance,
  LuBellRing,
  LuDroplets,
  LuFileText,
  LuHeartPulse,
  LuLanguages,
  LuPill,
  LuTestTube,
  LuUsersRound,
} from "react-icons/lu";

const modules = [
  ["OP booking", "Book hospital OP slots, share symptoms, and receive tokens before travel.", LuFileText],
  ["Emergency ambulance", "Request ambulance, bed hold, and doctor readiness for high priority cases.", LuAmbulance],
  ["Blood network", "Donate blood, request blood, and connect with nearby blood centers.", LuDroplets],
  ["Diagnostics", "Pre-book blood tests, scans, and receive digital reports online.", LuTestTube],
  ["Medicine care", "Track prescriptions, reminders, nearby pharmacy support, and refills.", LuPill],
  ["Pregnancy care", "Monthly checkups, vaccination reminders, do's and don'ts, and alerts.", LuHeartPulse],
  ["Family accounts", "Manage children, parents, elderly members, and shared reports.", LuUsersRound],
  ["Voice reminders", "Elder-friendly medicine and checkup voice notifications.", LuBellRing],
  ["Multilingual access", "English, Hindi, Telugu-ready healthcare flows.", LuLanguages],
];

export default function CareModules() {
  return (
    <div className="bg-white">
      <section
        className="bg-slate-950 px-4 py-20 text-white md:px-8"
        style={{
          backgroundImage:
            "linear-gradient(120deg, rgba(2,6,23,0.92), rgba(2,6,23,0.68)), url('https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1800&q=85')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="mx-auto max-w-7xl">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-300">
            Care modules
          </p>
          <h1 className="mt-4 max-w-4xl text-5xl font-black leading-tight md:text-7xl">
            Save lives with pre-booked care
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-200">
            SmartHealth modules connect OP booking, ambulance readiness, blood support, diagnostics, medicines, reports, and reminders before the patient reaches the care center.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {modules.map(([title, text, Icon]) => (
            <article key={title} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
              <div className="grid h-14 w-14 place-items-center rounded-md bg-emerald-50 text-2xl text-emerald-700">
                <Icon />
              </div>
              <h2 className="mt-5 text-xl font-black text-slate-950">{title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
