import { useState } from "react";
import {
  LuBadgeCheck,
  LuBanknote,
  LuBuilding2,
  LuChevronDown,
  LuFileCheck2,
  LuMail,
  LuShieldCheck,
  LuUsersRound,
} from "react-icons/lu";

import { submitPartnerApplication } from "../../services/marketplaceService";
import { fieldError, getFieldErrors } from "../../utils/fieldErrors";
import { getApiErrorMessage } from "../../utils/apiError";

const initialForm = {
  partnerType: "HOSPITAL",
  organizationName: "",
  ownerName: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  licenseNumber: "",
  registrationNumber: "",
  bankAccount: "",
  ifscCode: "",
  servicesOffered: "",
  documentLinks: "",
  portalPassword: "",
  confirmPortalPassword: "",
  departments: "",
  doctorDetails: "",
  certificateDetails: "",
  billingAndPaymentDetails: "",
  imageLinks: "",
};

const documents = [
  "Hospital registration certificate",
  "Clinical establishment license",
  "Owner PAN / business PAN",
  "Bank account details for payouts",
  "Doctor roster and department list",
  "Facility photos, ICU/bed capacity, ambulance support",
];

const faqs = [
  ["What documents are required?", "Registration certificate, clinical license, PAN, bank details, facility photos, doctor roster, and service availability."],
  ["How long does verification take?", "Most applications move to review immediately. Admin can approve, reject, or request updates from the admin operations dashboard."],
  ["Who can register?", "Hospitals, medical centers, diagnostic centers, and blood centers can join the SmartHealth marketplace."],
  ["How are payouts handled?", "Bank details are captured during onboarding so future OP, diagnostic, ambulance, and pharmacy settlements can be reconciled."],
];

export default function PartnerWithUs() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [openFaq, setOpenFaq] = useState(0);

  const update = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setFieldErrors({});

    if (form.portalPassword !== form.confirmPortalPassword) {
      setError("Portal password and confirm password must match.");
      return;
    }

    try {
      const payload = Object.fromEntries(
        Object.entries(form).filter(([key]) => key !== "confirmPortalPassword")
      );
      const application = await submitPartnerApplication(payload);
      setMessage(`Application #${application.id} submitted for verification. After admin approval, use this email and portal password to login.`);
      setForm(initialForm);
    } catch (submitError) {
      console.log(submitError);
      setFieldErrors(getFieldErrors(submitError));
      setError(getApiErrorMessage(submitError, "Application submission failed. Check required details and try again."));
    }
  };

  return (
    <div className="bg-white text-slate-950">
      <section
        className="relative min-h-[58vh] overflow-hidden bg-cover bg-center text-white"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(2,6,23,0.88), rgba(2,6,23,0.48)), url('https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1800&q=85')",
        }}
      >
        <div className="mx-auto flex min-h-[58vh] max-w-7xl flex-col justify-between px-4 py-8 md:px-8">
          <div className="flex justify-end">
            <a href="#register" className="rounded-full bg-white px-7 py-3 text-sm font-black text-slate-950 shadow-lg transition hover:bg-emerald-100">
              Register / Join
            </a>
          </div>
          <div className="max-w-3xl pb-16">
            <p className="text-sm font-black uppercase tracking-wide text-emerald-300">
              Partner with SmartHealth
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight md:text-7xl">
              Bring your hospital desk online
            </h1>
            <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-100">
              Receive patient OP requests, allot doctors and slots, upload bills and reports, and manage your care center like a digital operations desk.
            </p>
          </div>
        </div>
      </section>

      <section className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 md:px-8">
        <div className="rounded-lg bg-white p-8 shadow-2xl">
          <h2 className="text-3xl font-black">Get started: it only takes 10 minutes</h2>
          <p className="mt-2 text-slate-500">
            Keep these documents and details ready for a smooth sign-up.
          </p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {documents.map((doc) => (
              <div key={doc} className="flex items-center gap-3 text-sm font-bold text-slate-800">
                <LuBadgeCheck className="text-xl text-emerald-600" />
                {doc}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <div className="mb-12 flex items-center gap-6">
          <div className="h-px flex-1 bg-slate-300" />
          <h2 className="text-center text-4xl font-black">Why should you partner with SmartHealth?</h2>
          <div className="h-px flex-1 bg-slate-300" />
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          <Benefit icon={LuUsersRound} title="Reach new patients" text="Be discovered by families searching OP, diagnostics, pregnancy care, blood support, and emergency services nearby." />
          <Benefit icon={LuShieldCheck} title="Operational trust" text="Verified onboarding, doctor rosters, queue visibility, and patient records create a safer digital care flow." />
          <Benefit icon={LuMail} title="Onboarding support" text="SmartHealth admin can review, approve, and help your center go live with complete service data." />
        </div>
      </section>

      <section id="register" className="bg-[#eef5ff] px-4 py-20 md:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-blue-700">Partner application</p>
            <h2 className="mt-3 text-4xl font-black">Register your hospital, diagnostic center, or blood center</h2>
            <p className="mt-4 leading-7 text-slate-600">
              This creates a real backend application record for admin verification. During registration itself, add doctors, services, certificates, and facility details so no separate hospital desk setup is required.
            </p>
            <div className="mt-8 grid gap-4">
              <Mini icon={LuFileCheck2} label="Document verification" />
              <Mini icon={LuBuilding2} label="Center profile setup" />
              <Mini icon={LuBanknote} label="Payout and settlement readiness" />
            </div>
          </div>

          <form onSubmit={submit} className="rounded-lg bg-white p-6 shadow-xl">
            {message && (
              <div className="mb-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
                {message}
              </div>
            )}
            {error && (
              <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
                {error}
              </div>
            )}
            <div className="grid gap-4 md:grid-cols-2">
              <Select name="partnerType" value={form.partnerType} onChange={update}>
                <option value="HOSPITAL">Hospital</option>
                <option value="MEDICAL_CENTER">Medical center</option>
                <option value="DIAGNOSTIC_CENTER">Diagnosis center</option>
                <option value="BLOOD_CENTER">Blood center</option>
                <option value="MEDICAL_STORE">Medical store</option>
                <option value="AMBULANCE_NETWORK">Ambulance network</option>
              </Select>
              <Input name="organizationName" placeholder="Organization name" value={form.organizationName} onChange={update} error={fieldError(fieldErrors, "organizationName")} />
              <Input name="ownerName" placeholder="Owner / admin name" value={form.ownerName} onChange={update} error={fieldError(fieldErrors, "ownerName")} />
              <Input name="phone" placeholder="Mobile number" value={form.phone} onChange={update} error={fieldError(fieldErrors, "phone")} />
              <Input type="email" name="email" placeholder="Email address" value={form.email} onChange={update} error={fieldError(fieldErrors, "email")} />
              <Input name="city" placeholder="City" value={form.city} onChange={update} error={fieldError(fieldErrors, "city")} />
              <Input name="licenseNumber" placeholder="Clinical / lab license number" value={form.licenseNumber} onChange={update} />
              <Input name="registrationNumber" placeholder="Hospital registration number" value={form.registrationNumber} onChange={update} />
              <Input name="bankAccount" placeholder="Bank account number" value={form.bankAccount} onChange={update} />
              <Input name="ifscCode" placeholder="IFSC code" value={form.ifscCode} onChange={update} />
              <Input type="password" name="portalPassword" placeholder="Create hospital portal password" value={form.portalPassword} onChange={update} />
              <Input type="password" name="confirmPortalPassword" placeholder="Confirm portal password" value={form.confirmPortalPassword} onChange={update} />
            </div>
            <textarea name="address" placeholder="Full address" value={form.address} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            {fieldError(fieldErrors, "address") && <p className="mt-1 text-xs font-semibold text-red-600">{fieldError(fieldErrors, "address")}</p>}
            <textarea name="servicesOffered" placeholder="Departments, tests, beds, ambulance, blood groups, pharmacy, pregnancy care support..." value={form.servicesOffered} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            <textarea name="departments" placeholder="Departments and specialties: cardiology, children, cancer, pregnancy, ICU, diagnostics..." value={form.departments} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            <textarea name="doctorDetails" placeholder="Doctor details: doctor name, experience, consultation fee, MBBS/MD/PhD certificate notes, availability..." value={form.doctorDetails} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="4" />
            <textarea name="certificateDetails" placeholder="Government certificates, clinical establishment license, lab license, blood bank license, pharmacy license, certificate numbers..." value={form.certificateDetails} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            <textarea name="billingAndPaymentDetails" placeholder="Patient billing process, OP fee range, payment methods, refund policy, payout account notes..." value={form.billingAndPaymentDetails} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            <textarea name="imageLinks" placeholder="Hospital photos, doctor photos, certificate image links, bill sample image links..." value={form.imageLinks} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            <textarea name="documentLinks" placeholder="Paste document links or notes for admin verification" value={form.documentLinks} onChange={update} required className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" rows="3" />
            <button className="mt-5 w-full rounded-md bg-blue-600 py-4 text-lg font-black text-white transition hover:bg-blue-700">
              Submit for verification
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 md:px-8">
        <h2 className="text-center text-4xl font-black">Frequently asked questions</h2>
        <div className="mt-10 space-y-4">
          {faqs.map(([question, answer], index) => (
            <button
              key={question}
              type="button"
              onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
              className="w-full rounded-lg border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-blue-200"
            >
              <span className="flex items-center justify-between gap-3 text-xl font-bold">
                {question}
                <LuChevronDown />
              </span>
              {openFaq === index && <span className="mt-4 block leading-7 text-slate-600">{answer}</span>}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Benefit({ icon: Icon, title, text }) {
  return (
    <div className="text-center">
      <Icon className="mx-auto text-5xl text-blue-600" />
      <h3 className="mt-8 text-2xl font-black">{title}</h3>
      <p className="mx-auto mt-4 max-w-xs leading-7 text-slate-600">{text}</p>
    </div>
  );
}

function Mini({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-white p-4 font-bold shadow-sm">
      <Icon className="text-xl text-blue-600" />
      {label}
    </div>
  );
}

function Input({ type = "text", error = "", ...props }) {
  return (
    <div>
      <input type={type} required className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" {...props} />
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}

function Select(props) {
  return <select required className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-blue-500" {...props} />;
}
