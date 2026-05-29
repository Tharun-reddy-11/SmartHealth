import { Link, Outlet, useNavigate } from "react-router-dom";
import {
  LuClipboardPlus,
  LuFilePenLine,
  LuLayoutDashboard,
  LuListOrdered,
  LuLogOut,
  LuStethoscope,
} from "react-icons/lu";

import { clearAuthSession, getCurrentUser } from "../utils/auth";

const links = [
  { to: "/doctor/dashboard", label: "Dashboard", icon: LuLayoutDashboard },
  { to: "/doctor/add-record", label: "Medical Record", icon: LuFilePenLine },
  { to: "/doctor/add-prescription", label: "Prescription", icon: LuClipboardPlus },
  { to: "/doctor/queue", label: "Queue", icon: LuListOrdered },
];

export default function DoctorLayout() {

  const navigate = useNavigate();
  const user = getCurrentUser();

  const logout = () => {
    clearAuthSession();
    navigate("/");
  };

  return (

    <div className="min-h-screen bg-[#f6f8fb] text-slate-950 lg:flex">

      <aside className="border-r border-slate-200 bg-white p-5 lg:min-h-screen lg:w-72">

        <Link to="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-md bg-emerald-600 text-white">
            <LuStethoscope />
          </span>
          <div>
            <p className="text-lg font-black">
              Doctor Panel
            </p>
            <p className="text-xs text-slate-500">
              {user.name || "Care team"}
            </p>
          </div>
        </Link>

        <div className="mt-8 flex gap-2 overflow-x-auto lg:flex-col">

          {links.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                to={item.to}
                className="flex items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
              >
                <Icon />
                {item.label}
              </Link>
            );
          })}
        </div>

        <button
          type="button"
          onClick={logout}
          className="mt-6 flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm font-semibold text-slate-500 transition hover:bg-red-50 hover:text-red-700"
        >
          <LuLogOut />
          Logout
        </button>

      </aside>

      <main className="flex-1 p-4 md:p-8">

        <Outlet />

      </main>

    </div>
  );
}
