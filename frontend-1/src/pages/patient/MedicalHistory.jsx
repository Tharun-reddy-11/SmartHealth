import { useCallback, useEffect, useState } from "react";
import { LuFileHeart, LuStethoscope } from "react-icons/lu";

import {
  getPatientMedicalHistory
} from "../../services/MedicalRecordService";
import { getCurrentUser } from "../../utils/auth";

export default function MedicalHistory() {

  const user = getCurrentUser();

  const [records, setRecords] = useState([]);

  const fetchHistory = useCallback(async () => {

    try {

      if (!user.id) {
        return;
      }

      const data =
        await getPatientMedicalHistory(user.id);

      setRecords(data);

    } catch (error) {

      console.log(error);
    }
  }, [user.id]);

  useEffect(() => {

    fetchHistory();

  }, [fetchHistory]);

  return (

    <div>

      <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
        <LuFileHeart />
        Patient history
      </p>
      <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">
        Smart health timeline
      </h1>

      <div className="mt-8 space-y-5">

        {records.map((record) => (

          <div
            key={record.id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">

              <div>
                <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
                  <LuStethoscope />
                  {record.doctor?.doctorName || "Doctor visit"}
                </p>
                <h2 className="mt-2 text-2xl font-black text-slate-950">
                  {record.diagnosis}
                </h2>
              </div>

              <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-bold text-slate-600">
                {record.visitDate}
              </span>

            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">

              <div>

                <h3 className="font-bold text-slate-950">
                  Symptoms
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {record.symptoms}
                </p>

              </div>

              <div>

                <h3 className="font-bold text-slate-950">
                  Prescribed Medicines
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {record.prescribedMedicines}
                </p>

              </div>

              <div>

                <h3 className="font-bold text-slate-950">
                  Allergies
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {record.allergies}
                </p>

              </div>

              <div>

                <h3 className="font-bold text-slate-950">
                  BP
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {record.bp}
                </p>

              </div>

            </div>

            <div className="mt-6">

              <h3 className="font-bold text-slate-950">
                Doctor Notes
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {record.notes}
              </p>

            </div>

          </div>
        ))}

      </div>

      {records.length === 0 && (
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
          No medical records yet.
        </div>
      )}

    </div>
  );
}
