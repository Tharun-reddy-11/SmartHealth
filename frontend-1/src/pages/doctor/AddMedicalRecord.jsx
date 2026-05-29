import { useState } from "react";
import { LuFilePenLine } from "react-icons/lu";

import {
  createMedicalRecord
} from "../../services/MedicalRecordService";

export default function AddMedicalRecord() {

  const [formData, setFormData] = useState({

    patientId: "",
    doctorId: 1,
    appointmentId: "",

    symptoms: "",
    diagnosis: "",
    prescribedMedicines: "",
    allergies: "",
    chronicDiseases: "",
    bloodGroup: "",
    height: "",
    weight: "",
    bp: "",
    sugarLevel: "",
    notes: "",
    reportUrl: "",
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

      await createMedicalRecord(formData);

      alert("Medical Record Added");

    } catch (error) {

      console.log(error);

      alert("Failed");
    }
  };

  return (

    <div className="mx-auto max-w-5xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">

      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
        <LuFilePenLine />
        Doctor record
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">
        Add medical record
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2"
      >

        <input
          type="number"
          name="patientId"
          placeholder="Patient ID"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="number"
          name="appointmentId"
          placeholder="Appointment ID"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="text"
          name="diagnosis"
          placeholder="Diagnosis"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="text"
          name="bloodGroup"
          placeholder="Blood Group"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="text"
          name="bp"
          placeholder="BP"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <input
          type="text"
          name="sugarLevel"
          placeholder="Sugar Level"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          onChange={handleChange}
        />

        <textarea
          name="symptoms"
          placeholder="Symptoms"
          rows="4"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500 md:col-span-2"
          onChange={handleChange}
        />

        <textarea
          name="prescribedMedicines"
          placeholder="Prescribed Medicines"
          rows="4"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500 md:col-span-2"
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
          Save Medical Record
        </button>

      </form>

    </div>
  );
}
