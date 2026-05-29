import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuClipboardPlus, LuFileImage, LuShieldCheck } from "react-icons/lu";

import BrandMark from "../../components/BrandMark";
import { registerUser } from "../../services/authService";
import { uploadImage } from "../../services/uploadService";
import { getDashboardPath, saveAuthSession } from "../../utils/auth";
import { getApiErrorMessage } from "../../utils/apiError";
import { fieldError, getFieldErrors } from "../../utils/fieldErrors";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  age: "",
  weight: "",
  gender: "",
  bloodGroup: "",
  diseaseHistory: "",
  allergies: "",
  previousReportImage: "",
  previousTabletImage: "",
  password: "",
  confirmPassword: "",
  role: "ROLE_USER",
};

export default function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [tabletFileName, setTabletFileName] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFile = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    setFileName(file.name);
    uploadImage(file)
      .then((url) =>
        setFormData((current) => ({
          ...current,
          previousReportImage: url,
        }))
      )
      .catch(() => setError("Failed to upload medical report image."));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setFieldErrors({});

    if (formData.password !== formData.confirmPassword) {
      setError("Password and confirm password must match.");
      return;
    }

    try {
      const data = await registerUser({
        ...formData,
        age: Number(formData.age),
        weight: Number(formData.weight),
      });

      saveAuthSession(data);
      navigate(getDashboardPath(data.role));
    } catch (error) {
      console.log(error);
      setFieldErrors(getFieldErrors(error));
      setError(getApiErrorMessage(error, "Registration failed. Check email, phone, and required details."));
    }
  };

  const handleTabletFile = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setTabletFileName(file.name);
    uploadImage(file)
      .then((url) =>
        setFormData((current) => ({
          ...current,
          previousTabletImage: url,
        }))
      )
      .catch(() => setError("Failed to upload tablet image."));
  };

  return (
    <div
      className="min-h-screen w-full bg-gradient-to-br from-emerald-50 via-white to-cyan-50 px-4 py-8 text-slate-950 md:px-8"
      style={{
        backgroundImage:
          "radial-gradient(circle at top left, rgba(16,185,129,0.18), transparent 34%), radial-gradient(circle at bottom right, rgba(6,182,212,0.16), transparent 30%)",
        backgroundSize: "cover",
      }}
    >
      <div className="mx-auto grid w-full max-w-7xl overflow-hidden rounded-3xl border border-white bg-white shadow-2xl shadow-cyan-900/10 lg:grid-cols-[0.42fr_0.58fr]">
        <aside className="relative min-h-[420px] overflow-hidden bg-emerald-950 p-7 text-white sm:p-10">
          <img
            className="absolute inset-0 h-full w-full object-cover opacity-75"
            src="https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1300&q=85"
            alt="patient registration"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-950/90 via-cyan-950/60 to-transparent" />
          <div className="relative z-10 flex h-full flex-col justify-between">
            <Link to="/" className="text-2xl font-black">
              <BrandMark dark />
            </Link>

            <div className="mt-12">
              <p className="text-sm font-black uppercase tracking-wide text-cyan-200">Patient onboarding</p>
              <h1 className="mt-4 max-w-lg text-4xl font-black leading-tight md:text-5xl">
                Create one account before your care journey begins.
              </h1>
              <p className="mt-5 max-w-lg leading-7 text-slate-200">
                Register as a patient to book OP visits, ambulance requests, diagnostics, pharmacy help, pregnancy care, blood support, and family health records.
              </p>
              <div className="mt-8 rounded-2xl border border-white/20 bg-white/15 p-5 backdrop-blur">
                <LuClipboardPlus className="text-3xl text-emerald-300" />
                <p className="mt-3 text-sm leading-6 text-slate-200">
                  Hospitals and care centers should use Partner With Us for verification and onboarding.
                </p>
              </div>
            </div>
          </div>
        </aside>

        <section className="min-w-0 bg-white p-5 text-slate-950 sm:p-8 lg:p-10">
          <form onSubmit={handleSubmit} className="mx-auto w-full max-w-3xl">
            <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-700">
              <LuShieldCheck />
              Secure patient registration
            </p>

            <h2 className="mt-3 text-3xl font-black leading-tight md:text-4xl">
              Create your SmartHealth patient account
            </h2>

            {error && (
              <div className="mt-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              <Field label="Full patient name">
                <Input name="name" placeholder="Enter full name" value={formData.name} onChange={handleChange} error={fieldError(fieldErrors, "name")} />
              </Field>
              <Field label="Email address">
                <Input type="email" name="email" placeholder="name@example.com" value={formData.email} onChange={handleChange} error={fieldError(fieldErrors, "email")} />
              </Field>
              <Field label="Phone number">
                <Input name="phone" placeholder="Registered mobile number" value={formData.phone} onChange={handleChange} error={fieldError(fieldErrors, "phone")} />
              </Field>
              <Field label="Age">
                <Input type="number" name="age" placeholder="Age" value={formData.age} onChange={handleChange} error={fieldError(fieldErrors, "age")} />
              </Field>
              <Field label="Weight">
                <Input type="number" name="weight" placeholder="Weight in kg" value={formData.weight} onChange={handleChange} error={fieldError(fieldErrors, "weight")} />
              </Field>
              <Field label="Gender">
                <select name="gender" value={formData.gender} onChange={handleChange} required className="w-full min-w-0 rounded-md border border-slate-200 bg-white p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                  <option value="">Select gender</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field label="Blood group">
                <select name="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required className="w-full min-w-0 rounded-md border border-slate-200 bg-white p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100">
                  <option value="">Blood group</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
                    <option key={group}>{group}</option>
                  ))}
                </select>
              </Field>
              <Field label="Password">
                <Input type="password" name="password" placeholder="Create password" value={formData.password} onChange={handleChange} />
              </Field>
              <Field label="Confirm password">
                <Input type="password" name="confirmPassword" placeholder="Confirm password" value={formData.confirmPassword} onChange={handleChange} />
              </Field>
            </div>

            <Field label="Medical history" className="mt-4">
              <textarea name="diseaseHistory" placeholder="Current disease, chronic conditions, pregnancy details, previous surgeries, current symptoms..." value={formData.diseaseHistory} onChange={handleChange} required className="w-full min-w-0 rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" rows="4" />
            </Field>
            <Field label="Allergies or medicine reactions" className="mt-4">
              <textarea name="allergies" placeholder="Mention allergies or medicine reactions" value={formData.allergies} onChange={handleChange} required className="w-full min-w-0 rounded-md border border-slate-200 p-3 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100" rows="3" />
            </Field>

            <label className="mt-4 flex cursor-pointer flex-col gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex min-w-0 items-center gap-3">
                <LuFileImage className="shrink-0 text-xl text-emerald-700" />
                <span className="truncate">{fileName || "Upload previous medical report image"}</span>
              </span>
              <span className="text-xs font-black uppercase tracking-wide text-emerald-700">Choose image</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
            </label>
            <label className="mt-4 flex cursor-pointer flex-col gap-3 rounded-md border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-bold text-slate-600 transition hover:border-emerald-300 hover:bg-emerald-50 sm:flex-row sm:items-center sm:justify-between">
              <span className="flex min-w-0 items-center gap-3">
                <LuFileImage className="shrink-0 text-xl text-emerald-700" />
                <span className="truncate">{tabletFileName || "Upload previous tablet/prescription image"}</span>
              </span>
              <span className="text-xs font-black uppercase tracking-wide text-emerald-700">Choose image</span>
              <input type="file" accept="image/*" className="hidden" onChange={handleTabletFile} />
            </label>

            <button
              type="submit"
              className="mt-6 w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 py-4 text-lg font-black text-white shadow-lg shadow-cyan-500/20 transition hover:-translate-y-0.5"
            >
              Create Patient Account
            </button>

            <p className="mt-6 text-center text-sm text-slate-600">
              Already registered?{" "}
              <Link to="/login" className="font-semibold text-emerald-700 hover:text-emerald-800">
                Login
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  );
}

function Field({ label, className = "", children }) {
  return (
    <label className={`block min-w-0 ${className}`}>
      <span className="mb-2 block text-sm font-black text-slate-700">{label}</span>
      {children}
    </label>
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
