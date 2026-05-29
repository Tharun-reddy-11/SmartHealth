import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuBellRing, LuClipboardPlus, LuKeyRound, LuShieldCheck } from "react-icons/lu";

import BrandMark from "../../components/BrandMark";
import { loginUser } from "../../services/authService";
import { getDashboardPath, saveAuthSession } from "../../utils/auth";
import { getApiErrorMessage } from "../../utils/apiError";
import { fieldError, getFieldErrors } from "../../utils/fieldErrors";

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    emailOrPhone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    try {
      const data = await loginUser(formData);
      saveAuthSession(data);
      navigate(getDashboardPath(data.role));
    } catch (error) {
      console.log(error);
      setFieldErrors(getFieldErrors(error));
      setError(getApiErrorMessage(error, "Invalid phone/email or password."));
    }
  };

  return (
    <div
      className="min-h-screen w-full bg-slate-950 px-4 py-8 text-white md:px-8"
      style={{
        backgroundImage:
          "linear-gradient(120deg, rgba(2,6,23,0.95), rgba(2,6,23,0.82)), url('https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1800&q=85')",
        backgroundSize: "cover",
        backgroundAttachment: "fixed",
      }}
    >
      <div className="mx-auto grid min-h-[calc(100vh-4rem)] w-full max-w-6xl overflow-hidden rounded-lg border border-white/10 bg-white shadow-2xl lg:grid-cols-[1fr_0.9fr]">
        <section className="relative hidden min-h-[620px] overflow-hidden bg-slate-950 p-10 lg:block">
          <img
            className="absolute inset-0 h-full w-full object-cover opacity-35"
            src="https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1300&q=85"
            alt="hospital care team"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-950/75 to-emerald-950/70" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <Link to="/" className="flex items-center gap-3 text-2xl font-black">
              <BrandMark dark />
            </Link>

            <div>
              <p className="text-sm font-black uppercase tracking-wide text-emerald-300">Secure patient access</p>
              <h2 className="mt-4 max-w-lg text-5xl font-black leading-tight">
                Continue your care from one trusted dashboard.
              </h2>
              <div className="mt-8 grid gap-4">
                <Feature icon={LuClipboardPlus} title="Medical timeline" text="Appointments, bills, reports, and prescriptions stay connected." />
                <Feature icon={LuBellRing} title="Smart reminders" text="Medicine, pregnancy, family care, and follow-up alerts are easy to track." />
              </div>
            </div>
          </div>
        </section>

        <section className="flex min-w-0 items-center justify-center bg-white p-6 text-slate-950 sm:p-10">
          <form onSubmit={handleSubmit} className="w-full max-w-md">
            <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-700">
              <LuShieldCheck />
              Patient secure login
            </p>

            <h1 className="mt-3 text-4xl font-black leading-tight">
              Login to SmartHealth
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Use your registered phone number or email and password to enter your dashboard.
            </p>

            {error && (
              <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="mt-7 space-y-4">
              <Input name="emailOrPhone" placeholder="Phone number or email address" value={formData.emailOrPhone} onChange={handleChange} error={fieldError(fieldErrors, "emailOrPhone") || fieldError(fieldErrors, "email")} />
              <Input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} error={fieldError(fieldErrors, "password")} />
            </div>

            <button
              type="submit"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-md bg-slate-950 py-3 font-black text-white transition hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-lg"
            >
              <LuKeyRound />
              Login
            </button>

            <p className="mt-6 text-center text-sm text-slate-600">
              New patient?{" "}
              <Link to="/register" className="font-semibold text-emerald-700 hover:text-emerald-800">
                Create patient account
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

function Feature({ icon: Icon, title, text }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/10 p-4 backdrop-blur">
      <Icon className="text-2xl text-emerald-300" />
      <h3 className="mt-3 text-lg font-black">{title}</h3>
      <p className="mt-1 text-sm leading-6 text-slate-200">{text}</p>
    </div>
  );
}

function Input({ type = "text", error = "", ...props }) {
  return (
    <div>
      <input
        type={type}
        className="w-full min-w-0 rounded-md border border-slate-200 bg-white p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
        required
        {...props}
      />
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
