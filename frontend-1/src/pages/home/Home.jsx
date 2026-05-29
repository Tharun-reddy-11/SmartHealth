import { Link } from "react-router-dom";
import {
  LuAmbulance,
  LuBellRing,
  LuBuilding2,
  LuCalendarClock,
  LuChevronDown,
  LuClipboardPlus,
  LuFlaskConical,
  LuHeartPulse,
  LuMapPin,
  LuPill,
  LuShieldCheck,
  LuSmartphone,
  LuUsersRound,
} from "react-icons/lu";

const appFeatures = [
  { icon: LuCalendarClock, label: "Book OP", text: "Pre-book hospital visits with live token and wait-time visibility." },
  { icon: LuAmbulance, label: "Ambulance", text: "Request emergency transport with hospital bed and doctor readiness." },
  { icon: LuFlaskConical, label: "Diagnostics", text: "Find nearby labs and pre-book blood tests, scans, and reports." },
  { icon: LuPill, label: "Medicines", text: "Connect digital prescriptions to nearby pharmacy support." },
  { icon: LuHeartPulse, label: "Pregnancy", text: "Monthly checkups, vaccination reminders, do's and don'ts, and alerts." },
  { icon: LuUsersRound, label: "Family care", text: "Manage children, parents, elderly members, and shared reports." },
];

const featureThemes = [
  "from-cyan-50 to-white text-cyan-700 border-cyan-100",
  "from-emerald-50 to-white text-emerald-700 border-emerald-100",
  "from-violet-50 to-white text-violet-700 border-violet-100",
  "from-amber-50 to-white text-amber-700 border-amber-100",
  "from-teal-50 to-white text-teal-700 border-teal-100",
  "from-blue-50 to-white text-blue-700 border-blue-100",
];

const stats = [
  ["20+", "seeded care partners"],
  ["24/7", "emergency coordination"],
  ["1 place", "records, reports, reminders"],
];

const careContinuity = [
  {
    icon: LuShieldCheck,
    title: "Verified care discovery",
    text: "Compare hospitals, diagnosis centers, pharmacies, and blood support by service, city, rating, and live crowd load.",
  },
  {
    icon: LuMapPin,
    title: "Location-first access",
    text: "Patients can search nearby care centers and choose the right partner before travelling across the city.",
  },
  {
    icon: LuBuilding2,
    title: "Hospital-ready routing",
    text: "Every OP, ambulance, blood, diagnostic, and medicine request reaches the selected care partner for action.",
  },
  {
    icon: LuClipboardPlus,
    title: "Medical continuity",
    text: "Slots, beds, doctor assignment, bills, prescriptions, and reports stay visible in the patient timeline.",
  },
];

const careImages = [
  {
    src: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=700&q=85",
    alt: "doctor consultation",
    title: "Pre-book OP",
    text: "Pick care before travel and avoid confused waiting.",
  },
  {
    src: "https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=700&q=85",
    alt: "modern hospital ward",
    title: "Ready hospital",
    text: "Hospitals receive requests and prepare slots, beds, and doctors.",
  },
  {
    src: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=900&q=85",
    alt: "pharmacy support",
    title: "After-care support",
    text: "Bills, reports, prescriptions, and medicines stay connected.",
  },
];

export default function Home() {
  return (
    <div className="bg-white text-slate-950">
      <section className="relative min-h-screen overflow-hidden bg-black text-white">
        <img
          className="animate-hero-drift absolute inset-0 h-full w-full object-cover opacity-65"
          src="https://images.unsplash.com/photo-1504439468489-c8920d796a29?auto=format&fit=crop&w=2200&q=85"
          alt="emergency care team preparing treatment"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-slate-950/45 to-slate-950/95" />

        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 md:px-8">
          <div className="py-7">
            <p className="text-4xl font-black tracking-tight">SmartHealth</p>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <h1 className="max-w-4xl text-5xl font-black leading-tight md:text-7xl">
              India&apos;s smart healthcare marketplace
            </h1>
            <p className="mt-6 max-w-2xl text-xl font-semibold leading-8 text-slate-100">
              Book OP, ambulance, diagnostics, blood support, medicine help, pregnancy care, and full medical records from one trusted platform.
            </p>
            <div className="mt-9 flex flex-col gap-4 sm:flex-row">
              <Link to="/register" className="rounded-md bg-white px-8 py-4 text-lg font-black text-slate-950 transition hover:bg-emerald-100">
                Get Started
              </Link>
              <Link to="/hospitals" className="rounded-md border border-white/50 px-8 py-4 text-lg font-black text-white transition hover:bg-white/10">
                Explore care centers
              </Link>
            </div>
            <a href="#marketplace" className="absolute bottom-8 flex flex-col items-center gap-2 text-sm font-bold text-white">
              Scroll down
              <LuChevronDown />
            </a>
          </div>
        </div>
      </section>

      <section id="marketplace" className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="text-center">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">SmartHealth care modules</p>
          <h2 className="mx-auto mt-3 max-w-3xl text-5xl font-black leading-tight text-slate-950">
            Care you can book before travel
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-xl leading-8 text-slate-600">
            Patients request care, hospitals receive it instantly, and bills, reports, payments, and follow-up records stay connected.
          </p>
        </div>

        <div className="relative mt-14 grid gap-5 md:grid-cols-3">
          {appFeatures.map((feature, index) => {
            const Icon = feature.icon;
            const theme = featureThemes[index % featureThemes.length];

            return (
              <article key={feature.label} className={`group relative overflow-hidden rounded-3xl border bg-gradient-to-br p-6 pb-20 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl ${theme}`}>
                <div className="absolute inset-x-8 -top-16 h-24 rounded-full bg-white/70 blur-2xl transition group-hover:scale-125" />
                <div className="relative mx-auto grid h-20 w-20 place-items-center rounded-3xl bg-white text-4xl shadow-lg shadow-slate-200/70 transition duration-300 group-hover:scale-110 group-hover:rotate-3">
                  <Icon />
                </div>
                <h3 className="relative mt-5 text-xl font-black text-slate-950">{feature.label}</h3>
                <p className="relative mt-3 leading-7 text-slate-600">{feature.text}</p>
                <div className="absolute inset-x-5 bottom-5 translate-y-6 rounded-2xl bg-slate-950 px-4 py-3 text-xs font-black text-white opacity-0 shadow-xl transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  Open SmartHealth and continue this care flow
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="relative overflow-hidden bg-black px-4 py-24 text-white md:px-8">
        <div className="absolute inset-x-0 top-0 h-16 rounded-b-[50%] bg-white" />
        <div className="mx-auto max-w-7xl text-center">
          <p className="text-2xl font-black text-white">SmartHealth Care+</p>
          <h2 className="mt-4 text-6xl font-black text-amber-300">CARE BENEFITS</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-amber-100">
            Faster OP access, emergency routing, family health continuity, and verified care partners across cities.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <Gold icon={LuAmbulance} title="Emergency routing" text="Ambulance, bed, and doctor readiness before arrival." />
            <Gold icon={LuClipboardPlus} title="Digital records" text="Prescriptions, reports, diagnoses, and timeline in one place." />
            <Gold icon={LuBellRing} title="Voice reminders" text="Medicine, pregnancy, vaccination, and checkup alerts." />
          </div>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-16 rounded-t-[50%] bg-white" />
      </section>

      <section className="overflow-hidden px-4 py-24 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_0.85fr] lg:items-center">
          <div className="min-w-0">
            <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Care without confusion</p>
            <h2 className="mt-3 text-4xl font-black leading-tight text-[#ee4b5f] md:text-6xl">
              Better healthcare for more people
            </h2>
            <p className="mt-6 max-w-2xl text-xl leading-8 text-slate-600">
              SmartHealth helps patients move from searching to confirmed care: find the right center, raise a request, receive hospital action, and keep every report, bill, and prescription in one place.
            </p>
            <div className="mt-10 grid gap-4 rounded-lg border border-rose-100 bg-white p-5 shadow-xl sm:grid-cols-3">
              {stats.map(([value, label]) => (
                <div key={label} className="min-w-0 rounded-md bg-slate-50 p-4 text-center">
                  <p className="break-words text-3xl font-black text-slate-800 md:text-4xl">{value}</p>
                  <p className="mt-1 text-sm font-semibold leading-6 text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-2 gap-4">
            {careImages.map((image, index) => (
              <VisualTile key={image.title} image={image} large={index === 2} offset={index === 1} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#fff0f2] px-4 py-20 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <h2 className="text-5xl font-black leading-tight">Download the app now!</h2>
            <p className="mt-5 text-xl leading-8 text-slate-600">
              Experience seamless healthcare booking, live queue tracking, emergency requests, family records, and pregnancy care on SmartHealth.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <StoreButton label="Google Play" />
              <StoreButton label="App Store" />
            </div>
          </div>
          <div className="relative mx-auto h-[430px] w-[260px] rounded-[3rem] border-[12px] border-slate-950 bg-white shadow-2xl">
            <div className="mx-auto mt-5 h-6 w-24 rounded-full bg-slate-950" />
            <div className="p-6 text-center">
              <LuSmartphone className="mx-auto mt-10 text-6xl text-[#ee4b5f]" />
              <h3 className="mt-8 text-2xl font-black">SmartHealth App</h3>
              <p className="mt-3 text-slate-500">Scan QR to download when mobile apps go live.</p>
              <div className="mx-auto mt-8 grid h-36 w-36 place-items-center rounded-lg border-4 border-rose-100 bg-[repeating-linear-gradient(45deg,#111_0_6px,#fff_6px_12px)]" />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">Complete patient care loop</p>
          <h2 className="mt-3 text-4xl font-black leading-tight">From first symptom to follow-up care</h2>
          <p className="mt-4 text-lg leading-8 text-slate-600">
            SmartHealth is built around practical hospital workflows: booking, emergency coordination, reports, bills, reminders, and family health management.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {careContinuity.map((item) => {
            const Icon = item.icon;

            return (
              <article key={item.title} className="group min-w-0 rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
                <div className="flex items-start gap-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-emerald-50 text-2xl text-emerald-700">
                    <Icon />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xl font-black">{item.title}</h3>
                    <p className="mt-2 leading-7 text-slate-600">{item.text}</p>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Gold({ icon: Icon, title, text }) {
  return (
    <div className="rounded-lg border border-amber-400/30 bg-white/5 p-6 text-left">
      <Icon className="text-4xl text-amber-300" />
      <h3 className="mt-5 text-2xl font-black">{title}</h3>
      <p className="mt-3 leading-7 text-amber-100">{text}</p>
    </div>
  );
}

function VisualTile({ image, large = false, offset = false }) {
  return (
    <figure className={`group relative overflow-hidden rounded-lg shadow-xl ${large ? "col-span-2 h-52 md:h-64" : `h-48 md:h-64 ${offset ? "mt-10" : ""}`}`}>
      <img
        className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
        src={image.src}
        alt={image.alt}
      />
      <figcaption className="absolute inset-x-3 bottom-3 translate-y-3 rounded-lg bg-white/95 p-4 opacity-0 shadow-xl backdrop-blur transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <p className="text-sm font-black text-slate-950">{image.title}</p>
        <p className="mt-1 text-xs font-semibold leading-5 text-slate-600">{image.text}</p>
      </figcaption>
    </figure>
  );
}

function StoreButton({ label }) {
  return (
    <div className="rounded-md bg-black px-5 py-3 text-white shadow">
      <p className="text-xs uppercase">Download on</p>
      <p className="text-xl font-black">{label}</p>
    </div>
  );
}
