import { LuClock, LuMapPin, LuPill, LuSearch } from "react-icons/lu";

const pharmacies = [
  { name: "Apollo Pharmacy", distance: "0.8 km", status: "Open", medicines: "BP, diabetes, fever medicines" },
  { name: "MedPlus", distance: "1.3 km", status: "Open", medicines: "Antibiotics, inhalers, vitamins" },
  { name: "Local Jan Aushadhi", distance: "2.1 km", status: "Closes 9:30 PM", medicines: "Generic medicines available" },
];

export default function PharmacyNetwork() {
  return (
    <div className="space-y-6">
      <header className="rounded-lg bg-slate-950 p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-300">
          <LuPill />
          Nearby pharmacy integration
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">Find medicines after consultation</h1>
        <p className="mt-3 max-w-3xl text-slate-200">
          Convert prescriptions into pharmacy-ready medicine lists and help patients locate nearby stores.
        </p>
      </header>

      <div className="relative">
        <LuSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="w-full rounded-md border border-slate-200 bg-white py-4 pl-12 pr-4 outline-none focus:border-emerald-500" placeholder="Search medicine or pharmacy..." />
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        {pharmacies.map((pharmacy) => (
          <article key={pharmacy.name} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
            <div className="grid h-11 w-11 place-items-center rounded-md bg-emerald-50 text-xl text-emerald-700">
              <LuPill />
            </div>
            <h2 className="mt-5 text-xl font-black text-slate-950">{pharmacy.name}</h2>
            <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
              <LuMapPin className="text-emerald-700" />
              {pharmacy.distance}
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <LuClock className="text-emerald-700" />
              {pharmacy.status}
            </p>
            <p className="mt-4 rounded-md bg-[#f6f8fb] p-3 text-sm font-semibold text-slate-700">{pharmacy.medicines}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
