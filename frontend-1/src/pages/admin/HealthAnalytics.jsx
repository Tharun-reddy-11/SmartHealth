import { useCallback, useEffect, useState } from "react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";

import {
  getDashboardAnalytics
} from "../../services/analyticsService";

export default function HealthAnalytics() {
  const [analytics, setAnalytics] =
    useState(null);

  const fetchAnalytics = useCallback(async () => {
    try {
      const data =
        await getDashboardAnalytics();
      setAnalytics(data);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  if (!analytics) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
        Loading analytics...
      </div>
    );
  }

  const appointmentData = [
    {
      name: "Today",
      appointments:
        analytics.todayAppointments,
    },
    {
      name: "Emergency",
      appointments:
        analytics.emergencyAppointments,
    },
  ];

  const platformData = [
    {
      name: "Patients",
      value: analytics.totalPatients,
    },
    {
      name: "Doctors",
      value: analytics.totalDoctors,
    },
    {
      name: "Appointments",
      value: analytics.totalAppointments,
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">
          Analytics
        </p>
        <h1 className="mt-2 text-3xl font-black text-slate-950 md:text-4xl">
          Health platform analytics
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card label="Total Patients" value={analytics.totalPatients} />
        <Card label="Total Doctors" value={analytics.totalDoctors} />
        <Card label="Crowd Level" value={analytics.crowdLevel} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="h-[420px] rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-black text-slate-950">
            Appointment Load
          </h2>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={appointmentData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="appointments" fill="#059669" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="h-[420px] rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-6 text-xl font-black text-slate-950">
            Platform Scale
          </h2>
          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={platformData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line dataKey="value" stroke="#0f172a" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Card({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-500">
        {label}
      </h2>
      <p className="mt-4 text-4xl font-black text-slate-950">
        {value}
      </p>
    </div>
  );
}
