import { LuHeartPulse } from "react-icons/lu";

export default function BrandMark({ compact = false, dark = false }) {
  return (
    <span className="inline-flex items-center gap-3">
      <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 via-cyan-400 to-blue-500 text-xl text-white shadow-lg shadow-cyan-500/20">
        <LuHeartPulse />
      </span>
      {!compact && (
        <span className={`text-xl font-black tracking-tight ${dark ? "text-white" : "text-slate-950"}`}>
          SmartHealth
        </span>
      )}
    </span>
  );
}
