import { useCallback, useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router";
import {
  BedDouble,
  Building2,
  ChevronDown,
  Loader2,
  LocateFixed,
  MapPin,
  Navigation,
  Phone,
  Search,
  Stethoscope,
  X,
} from "lucide-react";
import { UserContext } from "../../context/contexts";
import { useHospitalDoctorStore } from "../store";

const PAGE_SIZE = 24;
const RADII = [5, 10, 25, 50, 100];

const formatDistance = (m, approx) => {
  // Approximate points are an area centre, so round to whole km and mark with "≈".
  if (approx) return `≈ ${Math.max(1, Math.round(m / 1000))} km away`;
  return m < 1000 ? `${Math.round(m)} m away` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km away`;
};

const directionsUrl = (h) => {
  // Approximate points would drop a pin on the city centre; search by address instead.
  if (h.location?.coordinates && !h.locationApprox) {
    const [lng, lat] = h.location.coordinates;
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  const q = [h.name, h.address, h.district, h.state, h.pincode].filter(Boolean).join(", ");
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
};

function Select({ value, onChange, disabled, children, label }) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="h-12 w-full appearance-none rounded-xl bg-gray-800 pl-4 pr-10 text-sm text-white ring-1 ring-white/10 transition focus:outline-none focus:ring-2 focus:ring-green-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {children}
      </select>
      <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
    </label>
  );
}

function HospitalCard({ hospital, onViewDoctors }) {
  const place = [hospital.town, hospital.district, hospital.state].filter(Boolean);
  const uniquePlace = place.filter((p, i) => place.indexOf(p) === i).join(", ");
  const specialties = hospital.specialties || [];

  return (
    <article className="flex flex-col rounded-2xl bg-gray-800/70 p-5 ring-1 ring-white/10 transition hover:bg-gray-800 hover:ring-green-500/30">
      <div className="flex items-start gap-4">
        {hospital.image ? (
          <img src={hospital.image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
        ) : (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-green-500/10 text-green-400">
            <Building2 size={26} />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug text-white">{hospital.name}</h3>
          <div className="mt-1.5 flex flex-wrap gap-1.5 text-xs">
            {hospital.category && (
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-gray-300 ring-1 ring-white/10">
                {hospital.category}
              </span>
            )}
            {hospital.systemsOfMedicine && (
              <span className="rounded-full bg-white/5 px-2 py-0.5 text-gray-400 ring-1 ring-white/10">
                {hospital.systemsOfMedicine}
              </span>
            )}
            {hospital.distance !== undefined && (
              <span
                className="rounded-full bg-green-500/10 px-2 py-0.5 font-medium text-green-300 ring-1 ring-green-500/30"
                title={hospital.locationApprox ? "Approximate: the directory only gives an area location for this hospital" : undefined}
              >
                {formatDistance(hospital.distance, hospital.locationApprox)}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2 text-sm text-gray-400">
        <p className="flex gap-2">
          <MapPin size={16} className="mt-0.5 shrink-0 text-gray-500" />
          <span>
            {hospital.address && <span className="text-gray-300">{hospital.address}, </span>}
            {uniquePlace}
            {hospital.pincode && ` – ${hospital.pincode}`}
          </span>
        </p>
        {hospital.phone && (
          <p className="flex gap-2">
            <Phone size={16} className="mt-0.5 shrink-0 text-gray-500" />
            <a href={`tel:${hospital.phone.split(/[,/]/)[0].trim()}`} className="hover:text-white">
              {hospital.phone}
            </a>
          </p>
        )}
        {hospital.beds && (
          <p className="flex gap-2">
            <BedDouble size={16} className="mt-0.5 shrink-0 text-gray-500" />
            {hospital.beds} beds
          </p>
        )}
      </div>

      {specialties.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {specialties.slice(0, 3).map((s) => (
            <span key={s} className="rounded-md bg-sky-500/10 px-2 py-0.5 text-xs text-sky-300">
              {s}
            </span>
          ))}
          {specialties.length > 3 && (
            <span className="px-1 text-xs text-gray-500">+{specialties.length - 3} more</span>
          )}
        </div>
      )}

      <div className="mt-auto flex gap-2 pt-5">
        <button
          onClick={() => onViewDoctors(hospital)}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-500"
        >
          <Stethoscope size={16} /> View doctors
        </button>
        <a
          href={directionsUrl(hospital)}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 text-sm font-medium text-gray-200 ring-1 ring-white/10 transition hover:bg-white/10"
          aria-label={`Directions to ${hospital.name}`}
        >
          <Navigation size={16} /> Directions
        </a>
      </div>
    </article>
  );
}

function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-2xl bg-gray-800/70 p-5 ring-1 ring-white/10">
      <div className="flex gap-4">
        <div className="h-14 w-14 rounded-xl bg-white/10" />
        <div className="flex-1 space-y-2">
          <div className="h-4 w-3/4 rounded bg-white/10" />
          <div className="h-3 w-1/3 rounded bg-white/10" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <div className="h-3 w-full rounded bg-white/10" />
        <div className="h-3 w-2/3 rounded bg-white/10" />
      </div>
      <div className="mt-6 h-10 rounded-xl bg-white/10" />
    </div>
  );
}

export default function SearchInput() {
  const { url } = useContext(UserContext);
  const { setHospitalName } = useHospitalDoctorStore();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();

  const q = params.get("q") || "";
  const state = params.get("state") || "";
  const city = params.get("city") || "";
  const lat = params.get("lat") || "";
  const lng = params.get("lng") || "";
  const radius = params.get("radius") || "25";
  const nearMe = !!(lat && lng);

  // Identifies the current search. Results and errors are tagged with the search they
  // belong to, so loading/error are derived here instead of being reset in an effect.
  const searchKey = JSON.stringify([url, q, state, city, lat, lng, radius]);

  const [query, setQuery] = useState(q);
  const [states, setStates] = useState([]);
  const [citiesFor, setCitiesFor] = useState({ state: "", list: [] });
  const cities = state && citiesFor.state === state ? citiesFor.list : [];
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(0);
  const [loadedKey, setLoadedKey] = useState(null);
  const loading = loadedKey !== searchKey;
  const [loadingMore, setLoadingMore] = useState(false);
  const [locating, setLocating] = useState(false);
  const [errorFor, setErrorFor] = useState({ key: null, message: "" });
  const error = errorFor.key === searchKey ? errorFor.message : "";
  const setError = useCallback(
    (message) => setErrorFor({ key: searchKey, message }),
    [searchKey]
  );
  const requestId = useRef(0);

  const update = useCallback(
    (changes) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
          return next;
        },
        { replace: true }
      ),
    [setParams]
  );

  // Debounce typing into the URL.
  useEffect(() => {
    const id = setTimeout(() => {
      if (query.trim() !== q) update({ q: query.trim() });
    }, 350);
    return () => clearTimeout(id);
  }, [query, q, update]);

  useEffect(() => {
    axios
      .get(`${url}/api/hospitals/states`)
      .then((r) => setStates(r.data))
      .catch(() => setStates([]));
  }, [url]);

  useEffect(() => {
    if (!state) return;
    axios
      .get(`${url}/api/hospitals/cities`, { params: { state } })
      .then((r) => setCitiesFor({ state, list: r.data }))
      .catch(() => setCitiesFor({ state, list: [] }));
  }, [url, state]);

  // Sets state only in the request's callbacks, never synchronously, so the effect below
  // can call it. Page 1's loading state is derived from searchKey; "Show more" sets
  // loadingMore itself in loadMore().
  const fetchPage = useCallback(
    (pageToLoad) => {
      const id = ++requestId.current;
      const isCurrent = () => id === requestId.current; // false once a newer search starts
      return axios
        .get(`${url}/api/hospitals`, {
          params: {
            q: q || undefined,
            state: state || undefined,
            city: city || undefined,
            lat: lat || undefined,
            lng: lng || undefined,
            radius: nearMe ? radius : undefined,
            page: pageToLoad,
            limit: PAGE_SIZE,
          },
        })
        .then(({ data }) => {
          if (!isCurrent()) return;
          setItems((prev) => (pageToLoad === 1 ? data.items : [...prev, ...data.items]));
          setTotal(data.total);
          setPage(data.page);
          setPages(data.pages);
        })
        .catch((err) => {
          if (!isCurrent()) return;
          setError(
            err.response?.status === 429
              ? "Too many searches in a short time. Please wait a minute and try again."
              : "Couldn't load hospitals. Check your connection and try again."
          );
        })
        .finally(() => {
          if (!isCurrent()) return;
          if (pageToLoad === 1) setLoadedKey(searchKey);
          setLoadingMore(false);
        });
    },
    [url, q, state, city, lat, lng, radius, nearMe, searchKey, setError]
  );

  useEffect(() => {
    fetchPage(1);
  }, [fetchPage]);

  const loadMore = () => {
    setLoadingMore(true);
    setError("");
    fetchPage(page + 1);
  };

  const locateMe = () => {
    if (!navigator.geolocation) {
      return setError("Your browser can't share your location.");
    }
    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        update({
          lat: coords.latitude.toFixed(4),
          lng: coords.longitude.toFixed(4),
          radius,
        });
      },
      (err) => {
        setLocating(false);
        setError(
          err.code === err.PERMISSION_DENIED
            ? "Location access was blocked. Allow it in your browser's address bar to find hospitals near you."
            : "Couldn't get your location. Please try again."
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const viewDoctors = (hospital) => {
    setHospitalName(hospital.name);
    sessionStorage.setItem("hospital_id", hospital._id);
    navigate("/doctors", { state: { hospitalId: hospital._id, hospitalName: hospital.name } });
  };

  const hasFilters = q || state || city || nearMe;
  const totalAll = states.reduce((n, s) => n + s.count, 0);

  return (
    <section className="min-h-screen bg-gray-900 px-4 pb-16 pt-28 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 text-center">
          <h1 className="bg-gradient-to-b from-neutral-50 to-neutral-400 bg-clip-text text-3xl font-bold tracking-tight text-transparent sm:text-4xl">
            Find a hospital
          </h1>
          <p className="mt-2 text-gray-400">
            {totalAll
              ? `Search ${totalAll.toLocaleString("en-IN")} hospitals across ${states.length} ${states.length === 1 ? "state" : "states and UTs"}`
              : "Search hospitals across India"}
          </p>
        </header>

        {/* Filters */}
        <div className="rounded-2xl bg-gray-800/40 p-3 ring-1 ring-white/10 sm:p-4">
          <form onSubmit={(e) => e.preventDefault()} className="relative">
            <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Hospital name, pincode, area or specialty…"
              aria-label="Search hospitals"
              className="h-12 w-full rounded-xl bg-gray-800 pl-11 pr-4 text-white ring-1 ring-white/10 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </form>

          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
            <Select label="State" value={state} onChange={(v) => update({ state: v, city: "" })}>
              <option value="">All states</option>
              {states.map((s) => (
                <option key={s.name} value={s.name}>
                  {s.name} ({s.count.toLocaleString("en-IN")})
                </option>
              ))}
            </Select>
            <Select label="City or district" value={city} onChange={(v) => update({ city: v })} disabled={!state}>
              <option value="">{state ? "All cities / districts" : "Choose a state first"}</option>
              {cities.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name} ({c.count.toLocaleString("en-IN")})
                </option>
              ))}
            </Select>

            {nearMe ? (
              <div className="flex gap-2 sm:col-span-2 lg:col-span-1">
                <Select label="Distance" value={radius} onChange={(v) => update({ radius: v })}>
                  {RADII.map((r) => (
                    <option key={r} value={r}>
                      Within {r} km
                    </option>
                  ))}
                </Select>
                <button
                  type="button"
                  onClick={() => update({ lat: "", lng: "", radius: "" })}
                  className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl bg-green-500/10 px-3 text-sm font-medium text-green-300 ring-1 ring-green-500/30 transition hover:bg-green-500/20"
                  aria-label="Stop using my location"
                >
                  <LocateFixed size={16} /> Near me <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={locateMe}
                disabled={locating}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white/5 px-4 text-sm font-medium text-white ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-60 sm:col-span-2 lg:col-span-1"
              >
                {locating ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />}
                {locating ? "Locating…" : "Near me"}
              </button>
            )}
          </div>
        </div>

        {/* Results summary */}
        <div className="mb-4 mt-6 flex items-center justify-between text-sm text-gray-400">
          <span>
            {loading
              ? "Searching…"
              : `${total.toLocaleString("en-IN")} ${total === 1 ? "hospital" : "hospitals"}${
                  nearMe ? ` within ${radius} km, nearest first` : ""
                }`}
          </span>
          {hasFilters && (
            <button
              onClick={() => {
                setQuery("");
                setParams({}, { replace: true });
              }}
              className="text-gray-400 underline-offset-4 hover:text-white hover:underline"
            >
              Clear all
            </button>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-300 ring-1 ring-red-500/30">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          !error && (
            <div className="rounded-2xl bg-gray-800/40 px-6 py-16 text-center ring-1 ring-white/10">
              <Building2 size={36} className="mx-auto text-gray-600" />
              <h2 className="mt-4 text-lg font-semibold text-white">No hospitals found</h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-gray-400">
                {nearMe
                  ? "None within this distance. Try a larger radius, or search by state and city instead."
                  : "Try a different name or pincode, or widen your state and city filters."}
              </p>
            </div>
          )
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((h) => (
                <HospitalCard key={h._id} hospital={h} onViewDoctors={viewDoctors} />
              ))}
            </div>
            {page < pages && (
              <div className="mt-8 text-center">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/5 px-6 py-3 text-sm font-medium text-white ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-60"
                >
                  {loadingMore && <Loader2 size={16} className="animate-spin" />}
                  Show more ({(total - items.length).toLocaleString("en-IN")} left)
                </button>
              </div>
            )}
          </>
        )}

        <p className="mt-10 text-center text-xs text-gray-600">
          Hospital data: National Hospital Directory, National Health Portal; approximate locations
          from the All India Pincode Directory, India Post (data.gov.in). Government Open Data License –
          India.
        </p>
      </div>
    </section>
  );
}
