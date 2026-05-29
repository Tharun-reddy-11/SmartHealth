import { Link, Outlet, useLocation } from "react-router-dom";
import { LuActivity } from "react-icons/lu";

import BrandMark from "../components/BrandMark";
import { getCurrentUser } from "../utils/auth";

export default function MainLayout() {

  const location = useLocation();
  const user = getCurrentUser();
  const isGuest = !user.token;
  const isPatient = user.role === "ROLE_USER";
  const isAdmin = user.role === "ROLE_ADMIN" || user.role === "ROLE_SUPER_ADMIN";
  const isHospital = user.role === "ROLE_HOSPITAL";
  const isDoctor = user.role === "ROLE_DOCTOR";
  const showHomeHeader = location.pathname === "/";

  return (

    <div className="min-h-screen bg-[#f6f8fb] text-slate-950">

      {showHomeHeader && (
      <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur md:px-8">

        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">

          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-950"
          >
            <BrandMark />
          </Link>

          <div className="hidden items-center gap-6 text-sm font-semibold text-slate-600 md:flex">
            <Link className="hover:text-slate-950" to="/hospitals">Hospitals</Link>
            <Link className="hover:text-slate-950" to="/partner-with-us">Partner With Us</Link>
            <Link className="hover:text-slate-950" to="/care-modules">Care Modules</Link>
            <Link className="hover:text-slate-950" to="/for-hospitals">For Hospitals</Link>
            {isAdmin && <Link className="hover:text-slate-950" to="/admin/dashboard">Admin</Link>}
            {isHospital && <Link className="hover:text-slate-950" to="/hospital-partner/dashboard">Hospital Desk</Link>}
            {isDoctor && <Link className="hover:text-slate-950" to="/doctor/dashboard">Doctor Desk</Link>}
            {isPatient && <Link className="hover:text-slate-950" to="/patient/dashboard">Patient Dashboard</Link>}
          </div>

          <div className="flex items-center gap-2">
            {!isGuest ? (
              <span className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-700">
                {user.name || "Logged in"}
              </span>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-md px-4 py-2 text-sm font-semibold text-slate-700 transition hover:text-emerald-700"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>

        </div>

      </nav>
      )}

      <Outlet />

      <footer className="border-t border-slate-200 bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_0.8fr_0.8fr] md:px-8">
          <div>
            <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-400 text-slate-950">
                <LuActivity />
              </span>
              SmartHealth
            </Link>
            <p className="mt-4 max-w-md text-sm leading-6 text-slate-300">
              A smart hospital OP and patient care ecosystem for appointments, queue visibility, digital records, family care, insurance, pharmacy support, and accessible reminders.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-black uppercase tracking-wide text-emerald-300">Platform</h2>
            <div className="mt-4 grid gap-2 text-sm text-slate-300">
              <Link className="hover:text-white" to="/hospitals">Hospital discovery</Link>
              <Link className="hover:text-white" to="/partner-with-us">Partner onboarding</Link>
              {isGuest && <Link className="hover:text-white" to="/register">Get started</Link>}
              {isGuest && <Link className="hover:text-white" to="/login">Login</Link>}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-black uppercase tracking-wide text-emerald-300">Care Promise</h2>
            <p className="mt-4 text-sm leading-6 text-slate-300">
              "The best healthcare systems do not just treat illness; they reduce fear, waiting, and confusion."
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
