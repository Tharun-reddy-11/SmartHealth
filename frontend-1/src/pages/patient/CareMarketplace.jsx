import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LuAmbulance,
  LuBed,
  LuBellRing,
  LuCalendarClock,
  LuDroplets,
  LuFileText,
  LuFlaskConical,
  LuHeartPulse,
  LuIndianRupee,
  LuPill,
  LuRadioTower,
  LuStethoscope,
} from "react-icons/lu";

import { getAllHospitals } from "../../services/hospitalService";
import { createCareRequest, getPatientCareRequestsPaged } from "../../services/marketplaceService";
import { connectCareRequestSocket } from "../../services/websocketService";
import { getCurrentUser } from "../../utils/auth";
import { uploadImage } from "../../services/uploadService";
import { getApiErrorMessage } from "../../utils/apiError";
import { fieldError, getFieldErrors } from "../../utils/fieldErrors";

const requestCards = [
  { type: "OP_BOOKING", label: "Book OP", icon: LuCalendarClock, priority: "NORMAL", hint: "Hospital assigns doctor and OP slot" },
  { type: "AMBULANCE", label: "Book ambulance", icon: LuAmbulance, priority: "HIGH", hint: "Emergency bed and doctor readiness" },
  { type: "BLOOD_DONATION", label: "Donate blood", icon: LuDroplets, priority: "NORMAL", hint: "Blood center confirms donation slot" },
  { type: "BLOOD_REQUEST", label: "Request blood", icon: LuDroplets, priority: "HIGH", hint: "Blood center starts emergency match" },
  { type: "DIAGNOSTIC_TEST", label: "Book diagnostics", icon: LuFlaskConical, priority: "NORMAL", hint: "Center uploads report online" },
  { type: "MEDICINE_DELIVERY", label: "Book medicines", icon: LuPill, priority: "NORMAL", hint: "Pharmacy confirms bill and availability" },
  { type: "PREGNANCY_SUPPORT", label: "Pregnancy support", icon: LuHeartPulse, priority: "MEDIUM", hint: "Women care desk assigns checkup slot" },
];

const initialForm = {
  hospitalId: "",
  pickupLocation: "",
  preferredTime: "ASAP",
  patientCondition: "",
  notes: "",
  attachmentImage: "",
};

export default function CareMarketplace() {
  const user = getCurrentUser();
  const [requests, setRequests] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [selectedCard, setSelectedCard] = useState(requestCards[0]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [liveEvents, setLiveEvents] = useState([]);
  const [attachmentName, setAttachmentName] = useState("");
  const [requestPage, setRequestPage] = useState(0);
  const [requestPageMeta, setRequestPageMeta] = useState({ totalPages: 1 });

  const selectedHospital = useMemo(
    () => hospitals.find((hospital) => hospital.id === Number(form.hospitalId)),
    [hospitals, form.hospitalId]
  );

  const fetchRequests = useCallback(async () => {
    if (!user.id) {
      return;
    }

    const data = await getPatientCareRequestsPaged(user.id, requestPage, 6);
    setRequests(data.content || []);
    setRequestPageMeta({ totalPages: data.totalPages || 1 });
  }, [requestPage, user.id]);

  useEffect(() => {
    getAllHospitals().then(setHospitals).catch(console.log);
    fetchRequests().catch(console.log);

    if (!user.id) {
      return undefined;
    }

    const disconnect = connectCareRequestSocket({
      patientId: user.id,
      onEvent: (event) => {
        if (event.careRequest) {
          setRequests((current) => mergeCareRequest(current, event.careRequest));
        }

        setLiveEvents((current) => [event, ...current].slice(0, 5));
      },
      onConnectionError: () => console.log("Care request live socket unavailable"),
    });
    const refreshTimer = setInterval(() => fetchRequests().catch(console.log), 15000);

    return () => {
      disconnect();
      clearInterval(refreshTimer);
    };
  }, [fetchRequests, user.id]);

  const updateForm = (event) => {
    setFieldErrors((current) => ({ ...current, [event.target.name]: "" }));
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    setError("");
    setFieldErrors({});
    try {
      const careRequest = await createCareRequest({
        patientId: user.id,
        hospitalId: Number(form.hospitalId),
        requestType: selectedCard.type,
        priorityLevel: selectedCard.priority,
        pickupLocation: form.pickupLocation,
        destination: selectedHospital?.hospitalName || selectedCard.hint,
        city: selectedHospital?.location || "Hyderabad",
        preferredTime: form.preferredTime,
        patientCondition: form.patientCondition,
        notes: form.notes,
        attachmentImage: form.attachmentImage,
      });

      setMessage(`${selectedCard.label} request #${careRequest.id} sent to ${careRequest.hospital?.hospitalName || careRequest.assignedPartnerName}. Hospital will accept/reject and assign slot, bed, doctor, bill, and reports.`);
      setForm(initialForm);
      fetchRequests();
    } catch (error) {
      setFieldErrors(getFieldErrors(error));
      setError(getApiErrorMessage(error, "Could not submit request. Please verify details."));
    }
  };

  const handleAttachment = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    setAttachmentName(file.name);
    uploadImage(file)
      .then((url) => setForm((current) => ({ ...current, attachmentImage: url })))
      .catch(() => setError("Failed to upload attachment image."));
  };

  return (
    <div className="space-y-8">
      <header className="rounded-lg bg-slate-950 p-6 text-white">
        <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-300">
          <LuRadioTower />
          SmartHealth marketplace
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">
          Send care requests directly to a hospital or center
        </h1>
        <p className="mt-3 max-w-3xl text-slate-200">
          Choose the service, pick a verified center, submit required details, and track hospital assignment, bed hold, doctor, bills, and reports in one place.
        </p>
      </header>

      {message && (
        <div className="rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-bold text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          {error}
        </div>
      )}

      {liveEvents.length > 0 && (
        <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-5">
          <p className="flex items-center gap-2 text-sm font-black uppercase tracking-wide text-emerald-800">
            <LuRadioTower />
            Live hospital updates
          </p>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {liveEvents.map((event) => (
              <div key={`${event.requestId}-${event.createdAt}`} className="rounded-md bg-white p-4 shadow-sm">
                <p className="text-sm font-black text-slate-950">{event.title}</p>
                <p className="mt-1 text-sm text-slate-600">{event.message}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Select care service</h2>
          <div className="mt-5 grid gap-3 md:grid-cols-2">
            {requestCards.map((card) => {
              const Icon = card.icon;
              const active = selectedCard.type === card.type;

              return (
                <button
                  key={card.type}
                  type="button"
                  onClick={() => setSelectedCard(card)}
                  className={`rounded-lg border p-4 text-left transition hover:-translate-y-1 hover:shadow-xl ${active ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}
                >
                  <Icon className="text-3xl text-emerald-700" />
                  <h3 className="mt-4 font-black text-slate-950">{card.label}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{card.hint}</p>
                  <span className="mt-3 inline-flex rounded-full bg-white px-3 py-1 text-xs font-black text-slate-700">
                    {card.priority}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <form onSubmit={submitRequest} className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-black text-slate-950">Request details</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block md:col-span-2">
              <span className="mb-2 block text-sm font-bold text-slate-700">Select hospital / care center</span>
              <select
                name="hospitalId"
                value={form.hospitalId}
                onChange={updateForm}
                required
                className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
              >
                <option value="">Choose center</option>
                {hospitals.map((hospital) => (
                  <option key={hospital.id} value={hospital.id}>
                    {hospital.hospitalName} - {hospital.location} - {hospital.centerType || "HOSPITAL"}
                  </option>
                ))}
              </select>
              {fieldError(fieldErrors, "hospitalId") && (
                <p className="mt-1 text-xs font-semibold text-red-600">{fieldError(fieldErrors, "hospitalId")}</p>
              )}
            </label>

            <Input name="pickupLocation" placeholder="Pickup / patient address" value={form.pickupLocation} onChange={updateForm} error={fieldError(fieldErrors, "pickupLocation")} />
            <Input name="preferredTime" placeholder="Preferred time" value={form.preferredTime} onChange={updateForm} error={fieldError(fieldErrors, "preferredTime")} />
          </div>

          {selectedHospital && (
            <div className="mt-4 rounded-md bg-[#f6f8fb] p-4 text-sm text-slate-600">
              <p className="font-black text-slate-950">{selectedHospital.hospitalName}</p>
              <p className="mt-1">{selectedHospital.specialties}</p>
              <p className="mt-2 flex items-center gap-2 font-bold text-emerald-700">
                <LuBed />
                {selectedHospital.emergencyBeds || 0} emergency beds available
              </p>
            </div>
          )}

          <textarea
            name="patientCondition"
            placeholder="Patient condition, symptoms, blood group, pregnancy week, medicine list, test requirement..."
            value={form.patientCondition}
            onChange={updateForm}
            required
            className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
            rows="4"
          />
          {fieldError(fieldErrors, "patientCondition") && (
            <p className="mt-1 text-xs font-semibold text-red-600">{fieldError(fieldErrors, "patientCondition")}</p>
          )}
          <textarea
            name="notes"
            placeholder="Additional notes for hospital staff"
            value={form.notes}
            onChange={updateForm}
            className="mt-4 w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
            rows="3"
          />
          <label className="mt-4 flex cursor-pointer items-center justify-between rounded-md border border-dashed border-slate-300 bg-slate-50 p-3 text-sm font-semibold text-slate-600">
            <span className="truncate">{attachmentName || "Upload medical record/report image"}</span>
            <span className="rounded-md bg-white px-3 py-1 text-xs font-bold text-emerald-700">Choose file</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleAttachment} />
          </label>
          <button className="mt-5 w-full rounded-md bg-slate-950 py-4 text-lg font-black text-white transition hover:bg-slate-800">
            Send request to hospital
          </button>
        </form>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-black">My live hospital requests</h2>
        <div className="mt-5 grid gap-4">
          {requests.map((request) => (
            <RequestCard key={request.id} request={request} />
          ))}
          {requests.length === 0 && (
            <p className="text-slate-600">No marketplace requests yet.</p>
          )}
        </div>
        {requestPageMeta.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={requestPage <= 0}
              onClick={() => setRequestPage((current) => Math.max(0, current - 1))}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm font-bold text-slate-600">
              Page {requestPage + 1} / {requestPageMeta.totalPages}
            </span>
            <button
              type="button"
              disabled={requestPage >= requestPageMeta.totalPages - 1}
              onClick={() => setRequestPage((current) => current + 1)}
              className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

function RequestCard({ request }) {
  return (
    <article className="rounded-lg border border-slate-200 bg-[#f6f8fb] p-5">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-emerald-700">
            {request.requestType}
          </p>
          <h3 className="mt-1 text-2xl font-black text-slate-950">
            {request.hospital?.hospitalName || request.assignedPartnerName}
          </h3>
          <p className="mt-2 text-sm text-slate-600">{request.patientCondition}</p>
            {request.attachmentImage && (
              <img
                src={request.attachmentImage}
                alt="Patient uploaded record"
                className="mt-3 max-h-32 rounded-md border border-slate-200 object-cover"
              />
            )}
        </div>
        <span className="rounded-full bg-white px-4 py-2 text-xs font-black text-slate-700">
          {request.status}
        </span>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-4">
        <Info icon={LuStethoscope} label="Doctor" value={request.assignedDoctor?.doctorName || "Pending"} />
        <Info icon={LuCalendarClock} label="Slot" value={request.assignedSlot || request.preferredTime || "Pending"} />
        <Info icon={LuBed} label="Bed hold" value={request.bedNumber || request.bedHoldCode || "Pending"} />
        <Info icon={LuBellRing} label="ETA" value={`${request.estimatedMinutes || "-"} mins`} />
      </div>

      {(request.billAmount || request.billDescription || request.reportTitle || request.reportNotes) && (
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <div className="rounded-md bg-white p-4">
            <p className="flex items-center gap-2 text-sm font-black text-slate-950">
              <LuIndianRupee className="text-emerald-700" />
              Bill and amount
            </p>
            <p className="mt-2 text-2xl font-black text-slate-950">
              {request.billAmount ? `Rs. ${request.billAmount}` : "Pending"}
            </p>
            <p className="mt-1 text-sm text-slate-600">{request.billDescription}</p>
            {request.billImage && (
              <img src={request.billImage} alt="Bill uploaded by hospital" className="mt-3 max-h-44 rounded-md border border-slate-200 object-cover" />
            )}
          </div>
          <div className="rounded-md bg-white p-4">
            <p className="flex items-center gap-2 text-sm font-black text-slate-950">
              <LuFileText className="text-emerald-700" />
              Medical report
            </p>
            <p className="mt-2 text-lg font-black text-slate-950">{request.reportTitle || "Pending"}</p>
            <p className="mt-1 text-sm text-slate-600">{request.reportNotes}</p>
            {request.reportImage && (
              <img src={request.reportImage} alt="Report uploaded by hospital" className="mt-3 max-h-44 rounded-md border border-slate-200 object-cover" />
            )}
          </div>
        </div>
      )}
    </article>
  );
}

function Info({ icon: Icon, label, value }) {
  return (
    <div className="rounded-md bg-white p-4">
      <p className="flex items-center gap-2 text-xs font-black uppercase tracking-wide text-slate-500">
        <Icon className="text-emerald-700" />
        {label}
      </p>
      <p className="mt-2 font-black text-slate-950">{value}</p>
    </div>
  );
}

function mergeCareRequest(current, incoming) {
  const exists = current.some((request) => request.id === incoming.id);

  if (!exists) {
    return [incoming, ...current];
  }

  return current.map((request) => (request.id === incoming.id ? incoming : request));
}

function Input({ error = "", ...props }) {
  return (
    <div>
      <input
        className="w-full rounded-md border border-slate-200 p-3 outline-none focus:border-emerald-500"
        required
        {...props}
      />
      {error && <p className="mt-1 text-xs font-semibold text-red-600">{error}</p>}
    </div>
  );
}
