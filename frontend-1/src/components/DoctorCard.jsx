import { Link } from "react-router-dom";
import { LuCalendarClock, LuGraduationCap, LuStethoscope } from "react-icons/lu";

export default function DoctorCard({ doctor }) {
  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md">
      <img
        src={doctor.imageUrl || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=900&q=80"}
        alt={doctor.doctorName}
        className="h-56 w-full object-cover"
      />

      <div className="p-5">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-700">
          <LuStethoscope />
          {doctor.specialization}
        </p>

        <h2 className="mt-2 text-2xl font-black text-slate-950">
          {doctor.doctorName}
        </h2>

        <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
          <LuGraduationCap className="text-emerald-700" />
          {doctor.qualification}
        </p>

        <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
          <LuCalendarClock className="text-emerald-700" />
          {doctor.experience} years experience
        </p>

        <div className="mt-5 flex items-center justify-between gap-3">
          <span className="font-black text-emerald-700">
            Rs. {doctor.consultationFee}
          </span>

          <Link
            to={`/doctor/${doctor.id}`}
            className="rounded-md bg-slate-950 px-5 py-2 text-sm font-bold text-white transition hover:bg-slate-800"
          >
            Book OP
          </Link>
        </div>
      </div>
    </article>
  );
}
