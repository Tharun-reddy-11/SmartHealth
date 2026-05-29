import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  createPregnancy
} from "../../services/pregnancyService";
import { getCurrentUser } from "../../utils/auth";

export default function RegisterPregnancy() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [message, setMessage] = useState("");

  const [formData, setFormData] =
    useState({
      lastPeriodDate: "",
      weight: "",
      waterIntake: "",
      bloodPressure: "",
      babyMovement: "",
      notes: "",
      motherId: user.id,
    });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await createPregnancy({
        ...formData,
        motherId: user.id,
        weight: Number(formData.weight),
        waterIntake: Number(formData.waterIntake),
      });
      setMessage("Pregnancy profile registered successfully.");
      navigate("/patient/pregnancy");
    } catch (error) {
      console.log(error);
      setMessage("Failed to register pregnancy profile.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
        Pregnancy care
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">
        Register pregnancy profile
      </h1>

      {message && (
        <div className="mt-5 rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        <Input type="date" name="lastPeriodDate" value={formData.lastPeriodDate} onChange={handleChange} />
        <Input type="number" name="weight" placeholder="Weight" value={formData.weight} onChange={handleChange} />
        <Input type="number" name="waterIntake" placeholder="Water intake in liters" value={formData.waterIntake} onChange={handleChange} />
        <Input type="text" name="bloodPressure" placeholder="Blood pressure" value={formData.bloodPressure} onChange={handleChange} />
        <Input type="text" name="babyMovement" placeholder="Baby movement" value={formData.babyMovement} onChange={handleChange} />
        <textarea
          name="notes"
          placeholder="Monthly checkup notes"
          rows="4"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500 md:col-span-2"
          value={formData.notes}
          onChange={handleChange}
        />
        <button
          type="submit"
          className="rounded-md bg-slate-950 py-4 font-bold text-white transition hover:bg-slate-800 md:col-span-2"
        >
          Save Pregnancy Profile
        </button>
      </form>
    </div>
  );
}

function Input(props) {
  return (
    <input
      className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
      required
      {...props}
    />
  );
}
