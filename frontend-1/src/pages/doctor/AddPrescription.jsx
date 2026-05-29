import { useState } from "react";
import { LuClipboardPlus } from "react-icons/lu";

import {
  addPrescription
} from "../../services/prescriptionService";

export default function AddPrescription() {

  const [formData, setFormData] = useState({

    medicineName: "",
    dosage: "",
    durationDays: "",

    medicineTiming: "MORNING",

    foodInstruction: "AFTER_FOOD",

    notes: "",

    medicalRecordId: "",
    patientId: "",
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

      await addPrescription(formData);

      alert("Prescription Added");

    } catch (error) {

      console.log(error);

      alert("Failed");
    }
  };

  return (

    <div className="mx-auto max-w-4xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">

      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
        <LuClipboardPlus />
        Medicine plan
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">
        Add prescription
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >

        <input
          type="text"
          name="medicineName"
          placeholder="Medicine Name"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="text"
          name="dosage"
          placeholder="Dosage"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="number"
          name="durationDays"
          placeholder="Duration Days"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <select
          name="medicineTiming"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        >

          <option value="MORNING">
            Morning
          </option>

          <option value="AFTERNOON">
            Afternoon
          </option>

          <option value="NIGHT">
            Night
          </option>

        </select>

        <select
          name="foodInstruction"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        >

          <option value="AFTER_FOOD">
            After Food
          </option>

          <option value="BEFORE_FOOD">
            Before Food
          </option>

        </select>

        <input
          type="number"
          name="medicalRecordId"
          placeholder="Medical Record ID"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="number"
          name="patientId"
          placeholder="Patient ID"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <textarea
          name="notes"
          placeholder="Doctor Notes"
          rows="4"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500 md:col-span-2"
          onChange={handleChange}
        />

        <button
          type="submit"
          className="rounded-md bg-slate-950 py-4 font-bold text-white transition hover:bg-slate-800 md:col-span-2"
        >
          Save Prescription
        </button>

      </form>

    </div>
  );
}
