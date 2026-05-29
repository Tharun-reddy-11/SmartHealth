import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LuAmbulance, LuArrowLeft, LuCalendarCheck, LuCircleX } from "react-icons/lu";

import {
  bookAppointment
} from "../services/appointmentService";
import { getCurrentUser } from "../utils/auth";

const tomorrow = () => {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
};

export default function BookAppointmentModal({
  doctorId,
  closeModal,
}) {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [status, setStatus] = useState("");
  const [booked, setBooked] = useState(false);

  const [formData, setFormData] = useState({
    patientId: user.id,
    doctorId: doctorId,
    appointmentDate: tomorrow(),
    slotTime: "10:00 AM",
    firstVisit: true,
    symptoms: "",
    notes: "",
    priorityLevel: "NORMAL",
    age: "",
    weight: "",
    previousHospital: "",
    previousMedicines: "",
    allergies: "",
  });

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target;

    setFormData({
      ...formData,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");
    setBooked(false);

    if (!user.token) {
      navigate("/login");
      return;
    }

    const firstVisitNotes = formData.firstVisit
      ? `Age: ${formData.age || "not given"}; Weight: ${formData.weight || "not given"}; Previous hospital: ${formData.previousHospital || "not given"}; Previous medicines: ${formData.previousMedicines || "not given"}; Allergies: ${formData.allergies || "not given"}.`
      : "";

    try {
      const data = await bookAppointment({
        patientId: user.id,
        doctorId,
        appointmentDate: formData.appointmentDate,
        slotTime: formData.slotTime,
        firstVisit: formData.firstVisit,
        symptoms: formData.symptoms,
        priorityLevel: formData.priorityLevel,
        notes: `${formData.notes} ${firstVisitNotes}`.trim(),
      });

      setStatus(
        `Request submitted. Token ${data.tokenNumber}, queue position ${data.queuePosition}, estimated wait ${data.estimatedWaitingMinutes} minutes.`
      );
      setBooked(true);
    } catch (error) {
      console.log(error);
      setStatus("Booking failed. Please login again or try a different slot.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
              <LuCalendarCheck />
              OP request
            </p>
            <h1 className="mt-1 text-2xl font-black text-slate-950">
              Book appointment slot
            </h1>
          </div>

          <button
            type="button"
            onClick={closeModal}
            title="Close"
            className="grid h-10 w-10 place-items-center rounded-md bg-slate-100 text-slate-600 transition hover:bg-slate-200"
          >
            <LuCircleX />
          </button>
        </div>

        {status && (
          <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <p>{status}</p>
            {booked && (
              <button
                type="button"
                onClick={() => navigate("/patient/dashboard")}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-black text-white transition hover:bg-emerald-700"
              >
                <LuArrowLeft />
                Back to patient dashboard
              </button>
            )}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Appointment date">
              <input
                type="date"
                name="appointmentDate"
                value={formData.appointmentDate}
                className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
                onChange={handleChange}
                required
              />
            </Field>

            <Field label="Preferred slot">
              <select
                name="slotTime"
                value={formData.slotTime}
                className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
                onChange={handleChange}
                required
              >
                <option>10:00 AM</option>
                <option>11:00 AM</option>
                <option>12:00 PM</option>
                <option>02:00 PM</option>
                <option>04:00 PM</option>
              </select>
            </Field>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Visit type">
              <label className="flex h-12 items-center gap-3 rounded-md border border-slate-200 px-3 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  name="firstVisit"
                  checked={formData.firstVisit}
                  onChange={handleChange}
                />
                First visit to this doctor
              </label>
            </Field>

            <Field label="Care priority">
              <select
                name="priorityLevel"
                value={formData.priorityLevel}
                className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
                onChange={handleChange}
              >
                <option value="NORMAL">Normal</option>
                <option value="MEDIUM">Medium - needs earlier attention</option>
                <option value="HIGH">High - emergency fast track</option>
              </select>
            </Field>
          </div>

          {formData.priorityLevel === "HIGH" && (
            <div className="rounded-md border border-red-200 bg-red-50 p-4 text-sm font-semibold text-red-800">
              <span className="inline-flex items-center gap-2">
                <LuAmbulance />
                High priority alerts the hospital queue as an emergency request. For life-threatening symptoms, call local emergency services immediately.
              </span>
            </div>
          )}

          <Field label="Current symptoms">
            <textarea
              name="symptoms"
              placeholder="Describe the problem, pain, duration, fever, chest pain, breathing issue, etc."
              className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
              rows="4"
              value={formData.symptoms}
              onChange={handleChange}
              required
            />
          </Field>

          {formData.firstVisit && (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <h2 className="text-sm font-black uppercase tracking-wide text-slate-600">
                First visit details
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Input name="age" placeholder="Age" value={formData.age} onChange={handleChange} />
                <Input name="weight" placeholder="Weight in kg" value={formData.weight} onChange={handleChange} />
                <Input name="previousHospital" placeholder="Previous hospital or doctor" value={formData.previousHospital} onChange={handleChange} />
                <Input name="allergies" placeholder="Allergies" value={formData.allergies} onChange={handleChange} />
              </div>
              <textarea
                name="previousMedicines"
                placeholder="Previous medicines used"
                className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
                rows="3"
                value={formData.previousMedicines}
                onChange={handleChange}
              />
            </div>
          )}

          <Field label="Additional notes">
            <textarea
              name="notes"
              placeholder="Any other details for hospital staff"
              className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
              rows="3"
              value={formData.notes}
              onChange={handleChange}
            />
          </Field>

          <button
            type="submit"
            className="w-full rounded-md bg-slate-950 py-4 font-black text-white transition hover:bg-slate-800"
          >
            Submit OP Request
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      {children}
    </label>
  );
}

function Input(props) {
  return (
    <input
      className="w-full rounded-md border border-slate-200 bg-white p-3 outline-none focus:border-emerald-500"
      {...props}
    />
  );
}
