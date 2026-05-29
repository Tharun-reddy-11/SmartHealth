import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  LuAmbulance,
  LuArrowLeft,
  LuBuilding2,
  LuCrosshair,
  LuDroplets,
  LuFlaskConical,
  LuHeartPulse,
  LuMap,
  LuMapPin,
  LuPill,
  LuSearch,
  LuSlidersHorizontal,
  LuStethoscope,
} from "react-icons/lu";

import HospitalCard from "../../components/HospitalCard";
import {
  getHospitalsPaged,
  getNearbyHospitals,
  searchHospitalsPaged,
} from "../../services/hospitalService";
import { getCurrentUser } from "../../utils/auth";

const AIIMS_DELHI_IMAGE =
  "https://commons.wikimedia.org/wiki/Special:FilePath/AIIMS%20DELHI%20Building.jpg?width=1200";
const HOSPITAL_IMAGE_FALLBACK =
  "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1200&q=80";

const marketplaceTabs = [
  { key: "", label: "OP & Hospitals", icon: LuStethoscope },
  { key: "Ambulance", label: "Ambulance", icon: LuAmbulance },
  { key: "Diagnostics", label: "Diagnostics", icon: LuFlaskConical },
  { key: "Blood", label: "Blood & Pharmacy", icon: LuDroplets },
];

const categoryFilters = [
  {
    label: "Children",
    search: "Children",
    image: "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Cancer",
    search: "Cancer",
    image: "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Pregnancy",
    search: "Pregnancy",
    image: "https://images.unsplash.com/photo-1512678080530-7760d81faba6?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Blood",
    search: "Blood",
    image: "https://images.unsplash.com/photo-1615461066841-6116e61058f4?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Scans",
    search: "MRI",
    image: "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=500&q=80",
  },
  {
    label: "Medicines",
    search: "Pharmacy",
    image: "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=500&q=80",
  },
];

export default function Hospitals() {
  const user = getCurrentUser();
  const [hospitals, setHospitals] = useState([]);
  const [filters, setFilters] = useState({
    keyword: "",
    city: "",
    specialist: "",
    crowd: "ALL",
    category: "ALL",
    sort: "RATING_DESC",
  });
  const [activeTab, setActiveTab] = useState("");
  const [loading, setLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState("");
  const [page, setPage] = useState(0);
  const [pageMeta, setPageMeta] = useState({ totalPages: 1, totalElements: 0 });
  const [mapOpen, setMapOpen] = useState(false);
  const [mapSelection, setMapSelection] = useState({
    latitude: "",
    longitude: "",
    radiusKm: 15,
  });

  const fetchHospitals = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getHospitalsPaged(page, 12);
      setHospitals(data.content || []);
      setPageMeta({
        totalPages: data.totalPages || 1,
        totalElements: data.totalElements || 0,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchHospitals();
  }, [fetchHospitals]);

  useEffect(() => {
    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        const specialist = activeTab || filters.specialist;
        const hasSearch = filters.keyword || filters.city || specialist;
        const data = hasSearch
          ? await searchHospitalsPaged({
              keyword: filters.keyword,
              city: filters.city,
              specialist,
              page,
              size: 12,
            })
          : await getHospitalsPaged(page, 12);
        setHospitals(data.content || []);
        setPageMeta({
          totalPages: data.totalPages || 1,
          totalElements: data.totalElements || 0,
        });
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [activeTab, filters.keyword, filters.city, filters.specialist, page]);

  const filteredHospitals = useMemo(
    () =>
      hospitals
        .filter((hospital) =>
          filters.crowd === "ALL" ? true : hospital.crowdStatus === filters.crowd
        )
        .filter((hospital) =>
          filters.category === "ALL"
            ? true
            : (hospital.centerType || "HOSPITAL") === filters.category
        )
        .sort((left, right) => {
          if (filters.sort === "RATING_DESC") {
            return (right.rating || 0) - (left.rating || 0);
          }
          if (filters.sort === "POPULARITY_DESC") {
            return (right.popularityScore || right.totalPatients || 0) - (left.popularityScore || left.totalPatients || 0);
          }
          if (filters.sort === "REVIEWS_DESC") {
            return (right.reviewsCount || 0) - (left.reviewsCount || 0);
          }
          return 0;
        }),
    [hospitals, filters.category, filters.crowd, filters.sort]
  );

  const topBrands = useMemo(
    () => filteredHospitals.slice(0, 8),
    [filteredHospitals]
  );

  const updateFilter = (name, value) => {
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("Location is not supported in this browser.");
      return;
    }

    setLocationStatus("Detecting your location...");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const data = await getNearbyHospitals(latitude, longitude, mapSelection.radiusKm);
        setHospitals(data);
        setPageMeta({ totalPages: 1, totalElements: data.length || 0 });
        setMapSelection((current) => ({
          ...current,
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6),
        }));
        setLocationStatus(`Using your location: ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`);
      },
      () => setLocationStatus("Location permission was not allowed.")
    );
  };

  const getBrandImage = (hospital) => {
    if ((hospital.hospitalName || "").toLowerCase().includes("aiims delhi")) {
      return AIIMS_DELHI_IMAGE;
    }

    return hospital.imageUrl || HOSPITAL_IMAGE_FALLBACK;
  };

  const applySelectedLocation = async () => {
    const latitude = Number(mapSelection.latitude);
    const longitude = Number(mapSelection.longitude);

    if (Number.isNaN(latitude) || Number.isNaN(longitude)) {
      setLocationStatus("Please enter valid latitude and longitude.");
      return;
    }

    try {
      setLoading(true);
      const data = await getNearbyHospitals(latitude, longitude, mapSelection.radiusKm);
      setHospitals(data);
      setPageMeta({ totalPages: 1, totalElements: data.length || 0 });
      setLocationStatus(
        `Showing centers within ${mapSelection.radiusKm}km of ${latitude.toFixed(3)}, ${longitude.toFixed(3)}`
      );
      setMapOpen(false);
    } catch (error) {
      console.log(error);
      setLocationStatus("Could not fetch nearby centers.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <section
        className="border-b border-slate-100 bg-slate-950 bg-cover bg-center text-white"
        style={{
          backgroundImage:
            "linear-gradient(120deg, rgba(2,6,23,0.90), rgba(15,23,42,0.68)), url('https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1800&q=85')",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-12 md:px-8">
          {user.role === "ROLE_USER" && (
            <Link
              to="/patient/dashboard"
              className="mb-6 inline-flex w-fit items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-black text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white hover:text-slate-950"
            >
              <LuArrowLeft />
              Back to patient dashboard
            </Link>
          )}

          <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-4xl font-black tracking-tight text-white">SmartHealth care centers</p>
              <p className="mt-1 text-sm font-semibold text-slate-200">
                Care centers, OP slots, ambulance, blood, diagnostics, and medicines
              </p>
            </div>

            <div className="grid w-full gap-3 rounded-lg border border-slate-200 bg-white p-3 shadow-lg xl:max-w-3xl xl:grid-cols-[0.45fr_1fr]">
              <label className="flex items-center gap-3 border-b border-slate-100 px-2 py-2 xl:border-b-0 xl:border-r">
                <LuMapPin className="text-rose-500" />
                <input
                  value={filters.city}
                  onChange={(event) => updateFilter("city", event.target.value)}
                  className="w-full bg-transparent text-slate-700 outline-none"
                  placeholder="All India"
                />
              </label>
              <label className="flex items-center gap-3 px-2 py-2">
                <LuSearch className="text-slate-400" />
                <input
                  value={filters.keyword}
                  onChange={(event) => updateFilter("keyword", event.target.value)}
                  className="w-full bg-transparent text-slate-700 outline-none"
                  placeholder="Search for hospital, specialist, lab, blood bank..."
                />
              </label>
            </div>
          </div>

          <div className="mt-8 flex gap-8 overflow-x-auto pb-1">
            {marketplaceTabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;

              return (
                <button
                  key={tab.label}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex shrink-0 items-center gap-3 border-b-2 px-3 pb-4 text-xl font-bold transition ${
                    active
                      ? "border-rose-300 text-rose-200"
                      : "border-transparent text-slate-200 hover:text-white"
                  }`}
                >
                  <span className={`grid h-16 w-16 place-items-center rounded-full ${active ? "bg-rose-500/20" : "bg-white/10"}`}>
                    <Icon className="text-2xl" />
                  </span>
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#f8f8f8] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-3xl font-semibold text-slate-950 md:text-4xl">
              Inspiration for your first care request
            </h1>
          </div>

          <div className="mt-8 flex gap-8 overflow-x-auto pb-3">
            {categoryFilters.map((category) => (
              <button
                key={category.label}
                type="button"
                onClick={() => {
                  setActiveTab("");
                  updateFilter("specialist", category.search);
                }}
                className="group shrink-0 text-center transition hover:-translate-y-1"
              >
                <span className="block h-40 w-40 overflow-hidden rounded-full bg-white shadow-md ring-1 ring-slate-100">
                  <img
                    src={category.image}
                    alt={category.label}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                </span>
                <span className="mt-4 block text-xl font-semibold text-slate-950">
                  {category.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <h2 className="text-3xl font-semibold text-slate-950 md:text-4xl">
            Top care brands for you
          </h2>
          <div className="mt-8 flex gap-8 overflow-x-auto pb-4">
            {topBrands.map((hospital) => (
              <a
                key={hospital.id}
                href={`#center-${hospital.id}`}
                className="group w-40 shrink-0 text-center transition hover:-translate-y-1"
              >
                <span className="mx-auto block h-36 w-36 overflow-hidden rounded-full bg-white shadow-lg ring-1 ring-slate-100">
                  <img
                    src={getBrandImage(hospital)}
                    alt={hospital.hospitalName}
                    onError={(event) => {
                      event.currentTarget.src = HOSPITAL_IMAGE_FALLBACK;
                    }}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />
                </span>
                <span className="mt-4 block truncate text-lg font-semibold text-slate-950">
                  {hospital.hospitalName}
                </span>
                <span className="mt-1 block text-sm font-bold text-slate-500">
                  {hospital.location}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="sticky top-0 z-20 border-y border-slate-100 bg-white/95 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 md:px-8">
          <button
            type="button"
            onClick={useCurrentLocation}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
          >
            <LuCrosshair />
            Use location
          </button>
          <button
            type="button"
            onClick={() => setMapOpen(true)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
          >
            <LuMapPin />
            Pick on map
          </button>
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
            <LuSlidersHorizontal className="text-slate-400" />
            <select
              value={filters.crowd}
              onChange={(event) => updateFilter("crowd", event.target.value)}
              className="bg-transparent text-sm font-semibold text-slate-600 outline-none"
            >
              <option value="ALL">All crowd levels</option>
              <option value="LOW">Low crowd</option>
              <option value="MEDIUM">Medium crowd</option>
              <option value="HIGH">High crowd</option>
            </select>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
            <select
              value={filters.category}
              onChange={(event) => updateFilter("category", event.target.value)}
              className="bg-transparent text-sm font-semibold text-slate-600 outline-none"
            >
              <option value="ALL">All categories</option>
              <option value="HOSPITAL">Multi-speciality Hospitals</option>
              <option value="CLINIC">Clinics</option>
              <option value="BLOOD_CENTER">Blood Banks</option>
              <option value="DIAGNOSTIC_CENTER">Diagnostic Centers</option>
              <option value="AMBULANCE_SERVICE">Ambulance Services</option>
              <option value="EMERGENCY_CARE_CENTER">Emergency Care Centers</option>
              <option value="EYE_HOSPITAL">Eye Hospitals</option>
              <option value="DENTAL_HOSPITAL">Dental Hospitals</option>
              <option value="CHILDREN_HOSPITAL">Children Hospitals</option>
              <option value="ORTHOPEDIC_CENTER">Orthopedic Centers</option>
              <option value="CARDIOLOGY_CENTER">Cardiology Centers</option>
              <option value="MEDICAL_CENTER">Medical Centers</option>
              <option value="MEDICAL_STORE">Medical Stores</option>
              <option value="AMBULANCE_NETWORK">Ambulance Networks</option>
            </select>
          </div>
          <div className="flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 shadow-sm">
            <select
              value={filters.sort}
              onChange={(event) => updateFilter("sort", event.target.value)}
              className="bg-transparent text-sm font-semibold text-slate-600 outline-none"
            >
              <option value="RATING_DESC">Sort: Rating</option>
              <option value="POPULARITY_DESC">Sort: Popularity</option>
              <option value="REVIEWS_DESC">Sort: Reviews</option>
            </select>
          </div>
          <button
            type="button"
            onClick={() => updateFilter("specialist", "Emergency")}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-red-200 hover:text-red-600"
          >
            <LuAmbulance />
            Emergency ready
          </button>
          <button
            type="button"
            onClick={() => updateFilter("specialist", "Pharmacy")}
            className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 shadow-sm transition hover:border-emerald-200 hover:text-emerald-700"
          >
            <LuPill />
            Pharmacy
          </button>
          {locationStatus && (
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500">
              <LuMap />
              {locationStatus}
            </span>
          )}
        </div>
      </section>

      {mapOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
          <div className="w-full max-w-3xl rounded-lg bg-white p-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-black text-slate-950">Choose location on map</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Use your browser location or enter coordinates, then search nearby centers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMapOpen(false)}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-sm font-semibold text-slate-600"
              >
                Close
              </button>
            </div>

            <div className="mt-4 overflow-hidden rounded-md border border-slate-200">
              <iframe
                title="Google Maps location picker"
                className="h-72 w-full"
                loading="lazy"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(
                  mapSelection.latitude && mapSelection.longitude
                    ? `${mapSelection.latitude},${mapSelection.longitude}`
                    : filters.city || "Hyderabad"
                )}&z=13&output=embed`}
              />
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <input
                type="number"
                step="any"
                value={mapSelection.latitude}
                onChange={(event) =>
                  setMapSelection((current) => ({ ...current, latitude: event.target.value }))
                }
                placeholder="Latitude"
                className="w-full rounded-md border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="number"
                step="any"
                value={mapSelection.longitude}
                onChange={(event) =>
                  setMapSelection((current) => ({ ...current, longitude: event.target.value }))
                }
                placeholder="Longitude"
                className="w-full rounded-md border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
              />
              <input
                type="number"
                min="1"
                max="100"
                value={mapSelection.radiusKm}
                onChange={(event) =>
                  setMapSelection((current) => ({ ...current, radiusKm: Number(event.target.value) || 15 }))
                }
                placeholder="Radius (km)"
                className="w-full rounded-md border border-slate-200 p-3 text-sm outline-none focus:border-blue-500"
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={useCurrentLocation}
                className="rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
              >
                Detect my location
              </button>
              <button
                type="button"
                onClick={applySelectedLocation}
                className="rounded-md bg-slate-950 px-4 py-2 text-sm font-bold text-white"
              >
                Search nearby centers
              </button>
              <button
                type="button"
                onClick={() => window.open("https://maps.google.com", "_blank", "noopener,noreferrer")}
                className="rounded-md border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700"
              >
                Open full Google Maps
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="bg-[#f6f8fb] py-10">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-sm font-black uppercase tracking-wide text-emerald-700">
                Live care marketplace
              </p>
              <h2 className="mt-2 text-3xl font-black text-slate-950">
                {pageMeta.totalElements || filteredHospitals.length} centers available
              </h2>
            </div>
            <div className="flex flex-wrap gap-3 text-sm font-bold text-slate-600">
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
                <LuAmbulance className="text-emerald-700" />
                Ambulance-ready
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
                <LuBuilding2 className="text-emerald-700" />
                Hospitals, labs, blood, pharmacy
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 shadow-sm">
                <LuHeartPulse className="text-rose-500" />
                Pregnancy and emergency care
              </span>
            </div>
          </div>

          {loading ? (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
              Loading care centers...
            </div>
          ) : filteredHospitals.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-600">
              No care centers found. Try a different city, specialist, or crowd level.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {filteredHospitals.map((hospital) => (
                <div id={`center-${hospital.id}`} key={hospital.id} className="scroll-mt-32">
                  <HospitalCard hospital={hospital} />
                </div>
              ))}
            </div>
          )}
          {pageMeta.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={page <= 0}
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-2 text-sm font-bold text-slate-600">
                Page {page + 1} / {pageMeta.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pageMeta.totalPages - 1}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-md border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
