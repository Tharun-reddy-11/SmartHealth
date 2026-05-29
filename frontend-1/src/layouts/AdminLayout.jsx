import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LuBuilding2,
  LuChartNoAxesColumnIncreasing,
  LuClipboardCheck,
  LuLogOut,
  LuShieldCheck,
  LuUsersRound,
} from "react-icons/lu";

import BrandMark from "../components/BrandMark";
import { clearAuthSession, getCurrentUser } from "../utils/auth";

const links = [
  { to: "/admin/dashboard", label: "Command", icon: LuShieldCheck },
  { to: "/admin/doctors", label: "Doctor approvals", icon: LuClipboardCheck },
  { to: "/admin/hospital-ops", label: "Hospitals", icon: LuBuilding2 },
  { to: "/admin/users", label: "Users", icon: LuUsersRound },
  { to: "/admin/analytics", label: "Analytics", icon: LuChartNoAxesColumnIncreasing },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const user = getCurrentUser();

  const logout = () => {
    clearAuthSession();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,#d9fff3_0,#f8fbff_34%,#eef4ff_100%)] text-slate-950">
      <header className="sticky top-0 z-40 border-b border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-xl md:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-4">
            <Link to="/admin/dashboard">
              <BrandMark />
            </Link>
            <div className="text-right lg:text-left">
              <p className="text-xs font-black uppercase tracking-wide text-cyan-700">Admin workspace</p>
              <p className="text-sm font-bold text-slate-500">{user.name || "Platform admin"}</p>
            </div>
          </div>

          <nav className="flex gap-2 overflow-x-auto rounded-full border border-slate-200 bg-white p-1 shadow-sm">
            {links.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={({ isActive }) =>
                    `inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-black transition ${
                      isActive
                        ? "bg-slate-950 text-white shadow-lg"
                        : "text-slate-600 hover:bg-cyan-50 hover:text-cyan-700"
                    }`
                  }
                >
                  <Icon />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-50 px-4 py-2 text-sm font-black text-rose-700 transition hover:bg-rose-100"
          >
            <LuLogOut />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}
