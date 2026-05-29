import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LuPlus, LuUsersRound } from "react-icons/lu";

import {
  getFamilyMembers
} from "../../services/familyService";
import { getCurrentUser } from "../../utils/auth";

export default function FamilyDashboard() {

  const user = getCurrentUser();

  const [members, setMembers] =
    useState([]);

  const fetchMembers = useCallback(async () => {

    try {

      if (!user.id) {
        return;
      }

      const data =
        await getFamilyMembers(user.id);

      setMembers(data);

    } catch (error) {

      console.log(error);
    }
  }, [user.id]);

  useEffect(() => {

    fetchMembers();

  }, [fetchMembers]);

  return (

    <div>

      <div className="flex items-center justify-between">

        <div>
          <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
            <LuUsersRound />
            Family care
          </p>
          <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">
            Family health dashboard
          </h1>
        </div>

        <Link
          to="/patient/add-family-member"
          className="inline-flex items-center gap-2 rounded-md bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
        >
          <LuPlus />
          Add Member
        </Link>

      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">

        {members.map((member) => (

          <div
            key={member.id}
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
          >

            <div className="flex items-center justify-between">

              <div>

                <h2 className="text-2xl font-bold">

                  {member.fullName}

                </h2>

                <p className="text-gray-500 mt-2">

                  {member.relationType}

                </p>

              </div>

              {
                member.elderly && (

                  <span className="rounded-full bg-red-50 px-4 py-2 text-sm font-bold text-red-700">

                    Elderly

                  </span>
                )
              }

            </div>

            <div className="mt-6 space-y-4">

              <div className="rounded-lg bg-sky-50 p-4">

                <p className="text-gray-500">
                  Age
                </p>

                <h3 className="text-3xl font-bold mt-2">

                  {member.age}

                </h3>

              </div>

              <div className="rounded-lg bg-emerald-50 p-4">

                <p className="text-gray-500">
                  Blood Group
                </p>

                <h3 className="text-3xl font-bold mt-2">

                  {member.bloodGroup}

                </h3>

              </div>

              <div className="rounded-lg bg-amber-50 p-4">

                <p className="text-gray-500">
                  Medical Conditions
                </p>

                <h3 className="text-lg font-semibold mt-2">

                  {member.medicalConditions}

                </h3>

              </div>

              <div className="rounded-lg bg-red-50 p-4">

                <p className="text-gray-500">
                  Allergies
                </p>

                <h3 className="text-lg font-semibold mt-2">

                  {member.allergies}

                </h3>

              </div>

            </div>

          </div>
        ))}

      </div>

      {members.length === 0 && (
        <div className="mt-8 rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
          No family members added yet.
        </div>
      )}

    </div>
  );
}
