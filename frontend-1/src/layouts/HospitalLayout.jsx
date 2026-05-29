import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LuCalendarCheck,
  LuFileText,
  LuHospital,
  LuLogOut,
  LuRadioTower,
  LuSettings2,
  LuStethoscope,
} from "react-icons/lu";

import BrandMark from "../components/BrandMark";
import { clearAuthSession } from "../utils/auth";

const links = [
  { to: "/hospital-partner/dashboard", label: "Overview", helper: "Live earnings and workload", icon: LuHospital },
  { to: "/hospital-partner/op-requests", label: "OP requests", helper: "Accept or reject bookings", icon: LuCalendarCheck },
  { to: "/hospital-partner/care-routing", label: "Care routing", helper: "Slot, bed, doctor assignment", icon: LuRadioTower },
  { to: "/hospital-partner/reports", label: "Bills & reports", helper: "Upload, notify, collect payment", icon: LuFileText },
  { to: "/hospital-partner/profile", label: "Hospital data", helper: "Services, beds, public profile", icon: LuSettings2 },
  { to: "/hospital-partner/doctors", label: "Doctors", helper: "Submit for admin approval", icon: LuStethoscope },
];

export default function HospitalLayout() {
  const navigate = useNavigate();

  const logout = () => {
    clearAuthSession();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dcfff5_0%,transparent_34%),linear-gradient(135deg,#f8fffd_0%,#f6fbff_45%,#edf5ff_100%)] text-slate-950 lg:grid lg:grid-cols-[310px_1fr]">
      <aside className="sticky top-0 z-40 border-b border-cyan-100 bg-white/92 px-4 py-4 shadow-sm backdrop-blur-xl lg:h-screen lg:border-b-0 lg:border-r lg:px-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 lg:block">
          <Link to="/hospital-partner/dashboard" className="inline-flex">
            <BrandMark />
          </Link>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-2 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 lg:hidden"
          >
            <LuLogOut />
            Logout
          </button>
        </div>

        <nav className="mt-5 flex gap-2 overflow-x-auto pb-1 lg:block lg:space-y-2 lg:overflow-visible lg:pb-0">
          {links.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  `group flex min-w-[220px] items-center gap-3 rounded-2xl border px-4 py-3 transition lg:min-w-0 ${
                    isActive
                      ? "border-cyan-200 bg-slate-950 text-white shadow-xl shadow-slate-300/60"
                      : "border-transparent bg-white/70 text-slate-600 hover:border-emerald-100 hover:bg-white hover:text-emerald-700 hover:shadow-lg hover:shadow-emerald-100/50"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl text-lg transition ${isActive ? "bg-cyan-400 text-slate-950" : "bg-emerald-50 text-emerald-700 group-hover:scale-105"}`}>
                      <Icon />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-black">{item.label}</span>
                      <span className={`mt-0.5 block truncate text-xs font-semibold ${isActive ? "text-cyan-100" : "text-slate-400"}`}>
                        {item.helper}
                      </span>
                    </span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={logout}
          className="mt-6 hidden w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-4 py-3 text-sm font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 lg:inline-flex"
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
