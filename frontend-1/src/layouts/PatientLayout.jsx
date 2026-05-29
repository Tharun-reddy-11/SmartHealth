import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LuBellRing,
  LuCalendarDays,
  LuLanguages,
  LuHeartPulse,
  LuHistory,
  LuHouse,
  LuLogOut,
  LuNetwork,
  LuPill,
  LuShieldCheck,
  LuSiren,
  LuUsersRound,
} from "react-icons/lu";

import BrandMark from "../components/BrandMark";
import { clearAuthSession, getCurrentUser } from "../utils/auth";

const links = [
  { to: "/patient/dashboard", label: "Dashboard", icon: LuHouse },
  { to: "/patient/marketplace", label: "Care Marketplace", icon: LuNetwork },
  { to: "/patient/emergency", label: "Emergency", icon: LuSiren },
  { to: "/patient/appointments", label: "Appointments", icon: LuCalendarDays },
  { to: "/patient/history", label: "Health Timeline", icon: LuHistory },
  { to: "/patient/medicines", label: "Medicines", icon: LuBellRing },
  { to: "/patient/pregnancy", label: "Pregnancy Care", icon: LuHeartPulse },
  { to: "/patient/family", label: "Family Health", icon: LuUsersRound },
  { to: "/patient/insurance", label: "Insurance", icon: LuShieldCheck },
  { to: "/patient/pharmacy", label: "Pharmacy", icon: LuPill },
  { to: "/patient/accessibility", label: "Language & Voice", icon: LuLanguages },
];

export default function PatientLayout() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const logout = () => {
    clearAuthSession();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dcfff5_0%,transparent_34%),linear-gradient(135deg,#f8fffd_0%,#f6fbff_45%,#edf5ff_100%)] text-slate-950 lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="sticky top-0 z-40 border-b border-cyan-100 bg-white/92 px-4 py-4 shadow-sm backdrop-blur-xl lg:h-screen lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 lg:block">
          <Link to="/" className="inline-flex">
            <BrandMark />
          </Link>
          <div>
            <p className="mt-2 text-xs font-semibold text-slate-500 lg:ml-14">
              {user.name || "SmartHealth member"}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 lg:hidden"
          >
            <LuLogOut />
            Logout
          </button>
        </div>

        <nav className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-1.5 lg:overflow-visible lg:pb-0">
          {links.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `group flex min-w-[190px] items-center gap-2.5 rounded-2xl border px-3 py-2.5 transition lg:min-w-0 ${
                    isActive
                      ? "border-cyan-200 bg-slate-950 text-white shadow-xl shadow-slate-300/60"
                      : "border-transparent bg-white/70 text-slate-600 hover:border-emerald-100 hover:bg-white hover:text-emerald-700 hover:shadow-lg hover:shadow-emerald-100/50"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-base transition ${isActive ? "bg-cyan-400 text-slate-950" : "bg-emerald-50 text-emerald-700 group-hover:scale-105"}`}>
                      <Icon />
                    </span>
                    <span className="text-[13px] font-black">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="mt-5 hidden w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 lg:inline-flex"
        >
          <LuLogOut />
          Logout
        </button>
      </aside>

      <main className="min-w-0 px-4 py-6 md:px-8 lg:px-10">
        <Outlet />
      </main>
    </div>
  );
}
