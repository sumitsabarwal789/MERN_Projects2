import { useCallback, useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { useNavigate, useSearchParams } from "react-router";
import { VStack } from "@astryxdesign/core/VStack";
import { HStack } from "@astryxdesign/core/HStack";
import { Grid } from "@astryxdesign/core/Grid";
import { Card } from "@astryxdesign/core/Card";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { Button } from "@astryxdesign/core/Button";
import { Icon } from "@astryxdesign/core/Icon";
import { Link } from "@astryxdesign/core/Link";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Token } from "@astryxdesign/core/Token";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { BedDouble, Building2, LocateFixed, MapPin, Navigation, Phone, Stethoscope, X } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { useHospitalDoctorStore } from "../store";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";
import TiltCard from "../motion/TiltCard";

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

function InfoRow({ icon, children }) {
  return (
    <HStack gap={2} align="start">
      <Icon icon={icon} size="sm" color="secondary" className="mt-0.5 shrink-0" />
      <Text type="supporting" color="secondary">
        {children}
      </Text>
    </HStack>
  );
}

function HospitalCard({ hospital, onViewDoctors }) {
  const place = [hospital.town, hospital.district, hospital.state].filter(Boolean);
  const uniquePlace = place.filter((p, i) => place.indexOf(p) === i).join(", ");
  const specialties = hospital.specialties || [];

  return (
    <TiltCard max={6}>
      <Card height="100%" className="transition-shadow hover:ring-accent-soft">
        <VStack gap={4} height="100%">
          <HStack gap={4} align="start">
            {hospital.image ? (
              <img src={hospital.image} alt="" loading="lazy" className="size-14 shrink-0 rounded-md object-cover" />
            ) : (
              <HStack justify="center" align="center" className="size-14 shrink-0 rounded-md bg-accent-muted">
                <Icon icon={Building2} color="accent" />
              </HStack>
            )}
            <VStack gap={2} className="min-w-0">
              <Heading level={3} maxLines={2}>
                {hospital.name}
              </Heading>
              <HStack gap={1.5} wrap="wrap">
                {hospital.category && <Token label={hospital.category} size="sm" />}
                {hospital.systemsOfMedicine && <Token label={hospital.systemsOfMedicine} size="sm" />}
                {hospital.distance !== undefined && (
                  <Token
                    size="sm"
                    icon={<Icon icon={LocateFixed} />}
                    label={formatDistance(hospital.distance, hospital.locationApprox)}
                    description={
                      hospital.locationApprox
                        ? "Approximate: the directory only gives an area location for this hospital"
                        : undefined
                    }
                  />
                )}
              </HStack>
            </VStack>
          </HStack>

          <VStack gap={2}>
            <InfoRow icon={MapPin}>
              {hospital.address && `${hospital.address}, `}
              {uniquePlace}
              {hospital.pincode && ` – ${hospital.pincode}`}
            </InfoRow>
            {hospital.phone && (
              <InfoRow icon={Phone}>
                <Link href={`tel:${hospital.phone.split(/[,/]/)[0].trim()}`}>{hospital.phone}</Link>
              </InfoRow>
            )}
            {hospital.beds && <InfoRow icon={BedDouble}>{hospital.beds} beds</InfoRow>}
          </VStack>

          {specialties.length > 0 && (
            <HStack gap={1.5} wrap="wrap" align="center">
              {specialties.slice(0, 3).map((s) => (
                <Token key={s} label={s} size="sm" />
              ))}
              {specialties.length > 3 && (
                <Text type="supporting" color="secondary">
                  +{specialties.length - 3} more
                </Text>
              )}
            </HStack>
          )}

          <HStack gap={2} className="mt-auto pt-1">
            <Button
              label="View doctors"
              variant="primary"
              icon={<Icon icon={Stethoscope} />}
              onClick={() => onViewDoctors(hospital)}
              width="100%"
            />
            <Button
              label="Directions"
              isIconOnly
              icon={<Icon icon={Navigation} />}
              href={directionsUrl(hospital)}
              target="_blank"
              rel="noreferrer"
              tooltip={`Directions to ${hospital.name}`}
            />
          </HStack>
        </VStack>
      </Card>
    </TiltCard>
  );
}

function SkeletonCard({ index }) {
  return (
    <Card>
      <VStack gap={4}>
        <HStack gap={4}>
          <Skeleton width={56} height={56} radius={3} index={index} />
          <VStack gap={2} className="flex-1">
            <Skeleton width="75%" height={16} index={index} />
            <Skeleton width="35%" height={12} index={index} />
          </VStack>
        </HStack>
        <Skeleton width="100%" height={12} index={index} />
        <Skeleton width="65%" height={12} index={index} />
        <Skeleton width="100%" height={40} radius={3} index={index} />
      </VStack>
    </Card>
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
  const stateOptions = states.map((s) => ({
    value: s.name,
    label: s.name,
    description: `${s.count.toLocaleString("en-IN")} hospitals`,
  }));
  const cityOptions = cities.map((c) => ({
    value: c.name,
    label: c.name,
    description: `${c.count.toLocaleString("en-IN")} hospitals`,
  }));

  return (
    <VStack className="relative isolate">
      <PageBackdrop />
      <PageContainer>
        <PageHeader
          eyebrow="Find care"
          title="Find a hospital"
          description={
            totalAll
              ? `Search ${totalAll.toLocaleString("en-IN")} hospitals across ${states.length} ${
                  states.length === 1 ? "state" : "states and UTs"
                }.`
              : "Search hospitals across India."
          }
        />

        {/* Filters */}
        <Card padding={4} elevation="med" className="surface-glass">
          <VStack gap={3}>
            <form onSubmit={(e) => e.preventDefault()} role="search">
              <TextInput
                type="search"
                label="Search hospitals"
                isLabelHidden
                size="lg"
                startIcon="search"
                placeholder="Hospital name, pincode, area or specialty…"
                value={query}
                onChange={setQuery}
                hasClear
              />
            </form>
            <Grid columns={{ minWidth: 220, repeat: "fit" }} gap={3}>
              <Selector
                label="State"
                isLabelHidden
                placeholder="All states"
                options={stateOptions}
                value={state || null}
                onChange={(v) => update({ state: v || "", city: "" })}
                hasClear
                hasSearch
                presentation="adaptive"
              />
              <Selector
                label="City or district"
                isLabelHidden
                placeholder={state ? "All cities / districts" : "Choose a state first"}
                options={cityOptions}
                value={city || null}
                onChange={(v) => update({ city: v || "" })}
                isDisabled={!state}
                hasClear
                hasSearch
                presentation="adaptive"
              />
              {nearMe ? (
                <HStack gap={2}>
                  <Selector
                    label="Distance"
                    isLabelHidden
                    options={RADII.map((r) => ({ value: String(r), label: `Within ${r} km` }))}
                    value={radius}
                    onChange={(v) => update({ radius: v })}
                    width="100%"
                  />
                  <Button
                    label="Stop using my location"
                    isIconOnly
                    icon={<Icon icon={X} />}
                    tooltip="Stop using my location"
                    onClick={() => update({ lat: "", lng: "", radius: "" })}
                  />
                </HStack>
              ) : (
                <Button
                  label={locating ? "Locating…" : "Near me"}
                  icon={<Icon icon={LocateFixed} />}
                  isLoading={locating}
                  onClick={locateMe}
                  width="100%"
                />
              )}
            </Grid>
          </VStack>
        </Card>

        <VStack gap={5}>
          {/* Results summary */}
          <HStack justify="between" align="center" wrap="wrap" gap={2}>
            <Text color="secondary" aria-live="polite">
              {loading
                ? "Searching…"
                : `${total.toLocaleString("en-IN")} ${total === 1 ? "hospital" : "hospitals"}${
                    nearMe ? ` within ${radius} km, nearest first` : ""
                  }`}
            </Text>
            {hasFilters && (
              <Button
                label="Clear all"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setParams({}, { replace: true });
                }}
              />
            )}
          </HStack>

          {error && <Banner status="error" title={error} />}

          {loading ? (
            <Grid columns={{ minWidth: 300 }} gap={5}>
              {Array.from({ length: 6 }, (_, i) => (
                <SkeletonCard key={i} index={i} />
              ))}
            </Grid>
          ) : items.length === 0 ? (
            !error && (
              <Card padding={10}>
                <EmptyState
                  icon={<Icon icon={Building2} />}
                  title="No hospitals found"
                  description={
                    nearMe
                      ? "None within this distance. Try a larger radius, or search by state and city instead."
                      : "Try a different name or pincode, or widen your state and city filters."
                  }
                />
              </Card>
            )
          ) : (
            <VStack gap={8}>
              <Grid columns={{ minWidth: 300 }} gap={5}>
                {items.map((h) => (
                  <HospitalCard key={h._id} hospital={h} onViewDoctors={viewDoctors} />
                ))}
              </Grid>
              {page < pages && (
                <HStack justify="center">
                  <Button
                    label={`Show more (${(total - items.length).toLocaleString("en-IN")} left)`}
                    size="lg"
                    isLoading={loadingMore}
                    onClick={loadMore}
                  />
                </HStack>
              )}
            </VStack>
          )}
        </VStack>
      </PageContainer>
    </VStack>
  );
}
