import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuHeartPulse, LuPlus } from "react-icons/lu";

import {
  getMotherPregnancies
} from "../../services/pregnancyService";
import { getCurrentUser } from "../../utils/auth";

export default function PregnancyDashboard() {

  const user = getCurrentUser();

  const [pregnancies, setPregnancies] =
    useState([]);

  const fetchPregnancies = useCallback(async () => {

    try {

      if (!user.id) {
        return;
      }

      const data =
        await getMotherPregnancies(user.id);

      setPregnancies(data);

    } catch (error) {

      console.log(error);
    }
  }, [user.id]);

  useEffect(() => {

    fetchPregnancies();

  }, [fetchPregnancies]);

  return (

    <div>

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
            <LuHeartPulse />
            Women healthcare
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">
            Pregnancy care dashboard
          </h1>
        </div>
        <Link
          to="/patient/register-pregnancy"
          className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <LuPlus />
          Register
        </Link>
      </div>

      <div className="mt-8 space-y-5">

        {pregnancies.map((pregnancy) => (

          <div
            key={pregnancy.id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

              <div className="rounded-lg bg-rose-50 p-6">

                <h2 className="text-gray-500">
                  Current Week
                </h2>

                <p className="text-5xl font-bold mt-3">

                  {pregnancy.currentWeek}

                </p>

              </div>

              <div className="rounded-lg bg-sky-50 p-6">

                <h2 className="text-gray-500">
                  Due Date
                </h2>

                <p className="text-2xl font-bold mt-3">

                  {pregnancy.dueDate}

                </p>

              </div>

              <div className="rounded-lg bg-emerald-50 p-6">

                <h2 className="text-gray-500">
                  Water Intake
                </h2>

                <p className="text-5xl font-bold mt-3">

                  {pregnancy.waterIntake}L

                </p>

              </div>

            </div>

            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">

              <div className="rounded-lg bg-slate-50 p-6">

                <h3 className="font-semibold">
                  Blood Pressure
                </h3>

                <p className="mt-3 text-xl">

                  {pregnancy.bloodPressure}

                </p>

              </div>

              <div className="rounded-lg bg-slate-50 p-6">

                <h3 className="font-semibold">
                  Baby Movement
                </h3>

                <p className="mt-3 text-xl">

                  {pregnancy.babyMovement}

                </p>

              </div>

            </div>

            <div className="mt-8 rounded-lg bg-amber-50 p-6">

              <h3 className="font-semibold">
                Health Tips
              </h3>

              <ul className="mt-4 space-y-2 text-gray-700">

                <li>
                  Drink at least 3L water daily
                </li>

                <li>
                  Eat iron-rich foods
                </li>

                <li>
                  Sleep minimum 8 hours
                </li>

                <li>
                  Attend monthly checkups
                </li>

              </ul>

            </div>

          </div>
        ))}

      </div>

      {pregnancies.length === 0 && (
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
          No pregnancy profile registered yet.
        </div>
      )}

    </div>
  );
}
