import { useState } from "react";
import { LuBellRing, LuClipboardCheck, LuFileUp, LuShieldCheck } from "react-icons/lu";

const initialPolicies = [
  { provider: "Star Health", policy: "Family Floater", expiry: "2026-12-10", status: "Active" },
  { provider: "HDFC ERGO", policy: "Senior Citizen Cover", expiry: "2026-09-18", status: "Renewal due soon" },
];

export default function InsuranceCenter() {
  const [policies, setPolicies] = useState(initialPolicies);
  const [form, setForm] = useState({ provider: "", policy: "", expiry: "" });

  const addPolicy = (event) => {
    event.preventDefault();
    setPolicies([{ ...form, status: "Active" }, ...policies]);
    setForm({ provider: "", policy: "", expiry: "" });
  };

  return (
    <div className="space-y-6">
      <header className="rounded-lg bg-slate-950 p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-300">
          <LuShieldCheck />
          Insurance management
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">Policies, claims, and renewal reminders</h1>
        <p className="mt-3 max-w-3xl text-slate-200">
          Keep insurance cards, policy metadata, linked hospitals, and claim status visible for the family.
        </p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={addPolicy} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="flex items-center gap-2 text-xl font-black text-slate-950">
            <LuFileUp />
            Add policy
          </h2>
          <div className="mt-5 space-y-4">
            <Input placeholder="Insurance provider" value={form.provider} onChange={(event) => setForm({ ...form, provider: event.target.value })} />
            <Input placeholder="Policy name or number" value={form.policy} onChange={(event) => setForm({ ...form, policy: event.target.value })} />
            <Input type="date" value={form.expiry} onChange={(event) => setForm({ ...form, expiry: event.target.value })} />
            <button className="w-full rounded-md bg-slate-950 py-3 text-sm font-bold text-white transition hover:bg-slate-800">
              Save policy
            </button>
          </div>
        </form>

        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Family insurance wallet</h2>
          <div className="mt-5 space-y-3">
            {policies.map((item) => (
              <div key={`${item.provider}-${item.policy}`} className="rounded-md bg-[#f6f8fb] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-black text-slate-950">{item.provider}</p>
                    <p className="mt-1 text-sm text-slate-600">{item.policy}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-700">{item.status}</span>
                </div>
                <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-600">
                  <LuBellRing className="text-emerald-700" />
                  Expiry reminder: {item.expiry}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="flex items-center gap-2 text-xl font-black text-slate-950">
          <LuClipboardCheck />
          Claim workflow
        </h2>
        <div className="mt-5 grid gap-3 md:grid-cols-4">
          {["Upload bill", "Hospital review", "Insurer processing", "Claim settled"].map((step) => (
            <div key={step} className="rounded-md bg-emerald-50 p-4 text-sm font-bold text-emerald-900">{step}</div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Input(props) {
  return <input required className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500" {...props} />;
}
