import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  addFamilyMember
} from "../../services/familyService";
import { getCurrentUser } from "../../utils/auth";

export default function AddFamilyMember() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const [message, setMessage] = useState("");

  const [formData, setFormData] =
    useState({
      fullName: "",
      age: "",
      gender: "",
      relationType: "",
      bloodGroup: "",
      emergencyContact: "",
      dependent: true,
      elderly: false,
      medicalConditions: "",
      allergies: "",
      guardianId: user.id,
    });

  const handleChange = (e) => {
    const { name, value, type, checked } =
      e.target;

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

    try {
      await addFamilyMember({
        ...formData,
        age: Number(formData.age),
        guardianId: user.id,
      });
      setMessage("Family member added successfully.");
      navigate("/patient/family");
    } catch (error) {
      console.log(error);
      setMessage("Failed to add family member.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
        Family health
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-950">
        Add family member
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
        <Input type="text" name="fullName" placeholder="Full name" value={formData.fullName} onChange={handleChange} />
        <Input type="number" name="age" placeholder="Age" value={formData.age} onChange={handleChange} />
        <select
          name="gender"
          className="rounded-md border border-slate-200 p-4 outline-none focus:border-emerald-500"
          value={formData.gender}
          onChange={handleChange}
          required
        >
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>
        <Input type="text" name="relationType" placeholder="Relation type" value={formData.relationType} onChange={handleChange} />
        <Input type="text" name="bloodGroup" placeholder="Blood group" value={formData.bloodGroup} onChange={handleChange} />
        <Input type="text" name="emergencyContact" placeholder="Emergency contact" value={formData.emergencyContact} onChange={handleChange} />
        <Input type="text" name="medicalConditions" placeholder="Medical conditions" value={formData.medicalConditions} onChange={handleChange} />
        <Input type="text" name="allergies" placeholder="Allergies" value={formData.allergies} onChange={handleChange} />

        <label className="flex items-center gap-3 rounded-md border border-slate-200 p-4 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            name="dependent"
            checked={formData.dependent}
            onChange={handleChange}
          />
          Dependent account
        </label>

        <label className="flex items-center gap-3 rounded-md border border-slate-200 p-4 text-sm font-semibold text-slate-700">
          <input
            type="checkbox"
            name="elderly"
            checked={formData.elderly}
            onChange={handleChange}
          />
          Elderly member
        </label>

        <button
          type="submit"
          className="rounded-md bg-slate-950 py-4 font-bold text-white transition hover:bg-slate-800 md:col-span-2"
        >
          Save Family Member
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
