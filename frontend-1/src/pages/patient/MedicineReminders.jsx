import { useCallback, useEffect, useState } from "react";
import { LuBellRing, LuCircleCheck } from "react-icons/lu";

import {
  getPatientPrescriptions,
  markMedicineTaken
} from "../../services/prescriptionService";
import { getCurrentUser } from "../../utils/auth";

export default function MedicineReminders() {

  const user = getCurrentUser();

  const [prescriptions, setPrescriptions] =
    useState([]);

  const fetchPrescriptions = useCallback(async () => {

    try {

      if (!user.id) {
        return;
      }

      const data =
        await getPatientPrescriptions(user.id);

      setPrescriptions(data);

    } catch (error) {

      console.log(error);
    }
  }, [user.id]);

  useEffect(() => {

    fetchPrescriptions();

  }, [fetchPrescriptions]);

  const handleTaken = async (id) => {

    try {

      await markMedicineTaken(id);

      fetchPrescriptions();

    } catch (error) {

      console.log(error);
    }
  };

  return (

    <div>

      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
        <LuBellRing />
        Daily care
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">
        Medicine reminders
      </h1>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">

        {prescriptions.map((prescription) => (

          <div
            key={prescription.id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="flex items-center justify-between">

              <h2 className="text-2xl font-black text-slate-950">
                {prescription.medicineName}
              </h2>

              <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-black text-emerald-700">

                {prescription.medicineTiming}

              </span>

            </div>

            <p className="mt-4 text-sm text-slate-600">

              Dosage:
              {" "}
              {prescription.dosage}

            </p>

            <p className="mt-2 text-sm text-slate-600">

              Duration:
              {" "}
              {prescription.durationDays} Days

            </p>

            <p className="mt-2 text-sm text-slate-600">

              {prescription.foodInstruction}

            </p>

            <p className="mt-4 text-sm text-slate-600">

              Notes:
              {" "}
              {prescription.notes}

            </p>

            <div className="mt-6">

              {
                prescription.takenToday ? (

                  <div className="flex items-center justify-center gap-2 rounded-md bg-emerald-50 py-3 text-center font-bold text-emerald-700">

                    <LuCircleCheck />
                    Medicine taken today

                  </div>

                ) : (

                  <button
                    onClick={() =>
                      handleTaken(prescription.id)
                    }
                    className="w-full rounded-md bg-slate-950 py-3 font-bold text-white transition hover:bg-slate-800"
                  >
                    Mark as Taken
                  </button>
                )
              }

            </div>

          </div>
        ))}

      </div>

      {prescriptions.length === 0 && (
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
          No medicine reminders yet.
        </div>
      )}

    </div>
  );
}
