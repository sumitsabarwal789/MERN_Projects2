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
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Token } from "@astryxdesign/core/Token";
import { Banner } from "@astryxdesign/core/Banner";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Skeleton } from "@astryxdesign/core/Skeleton";
import { ArrowRight, BedDouble, Building2, LocateFixed, MapPin, Navigation, Phone, X } from "lucide-react";
import { UserContext } from "../../context/contexts";
import { useHospitalDoctorStore } from "../store";
import { PageBackdrop, PageContainer, PageHeader } from "../layout/Page";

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

// Two-letter monogram from the hospital's name, skipping brackets, numbers and filler words.
const SKIP = new Set(["the", "and", "of", "dr", "hospital", "hospitals"]);
function monogram(name = "") {
  const words = name
    .replace(/[()[\].,]/g, " ")
    .split(/\s+/)
    .filter((w) => /^[a-z]/i.test(w) && !SKIP.has(w.toLowerCase()));
  const picked = words.length ? words : name.split(/\s+/).filter((w) => /^[a-z]/i.test(w));
  return (picked.slice(0, 2).map((w) => w[0]).join("") || "H").toUpperCase();
}

function HospitalCard({ hospital, onViewDoctors }) {
  const place = [hospital.town, hospital.district, hospital.state].filter(Boolean);
  const uniquePlace = place.filter((p, i) => place.indexOf(p) === i).join(", ");
  const specialties = hospital.specialties || [];
  const tags = [hospital.category, hospital.systemsOfMedicine, ...specialties].filter(Boolean);
  const phone = hospital.phone?.split(/[,/]/)[0].trim();

  return (
    <Card height="100%" padding={0} className="group overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:ring-accent-soft">
      <VStack height="100%">
        <VStack gap={4} padding={5} className="flex-1">
          <HStack justify="between" align="start" gap={3}>
            {hospital.image ? (
              <img src={hospital.image} alt="" loading="lazy" className="size-12 shrink-0 rounded-lg object-cover" />
            ) : (
              <HStack justify="center" align="center" className="size-12 shrink-0 rounded-lg bg-accent-muted">
                <Text weight="bold" color="accent" className="tracking-wide">
                  {monogram(hospital.name)}
                </Text>
              </HStack>
            )}
            {hospital.distance !== undefined && (
              <Token
                size="sm"
                icon={<Icon icon={LocateFixed} />}
                label={formatDistance(hospital.distance, hospital.locationApprox)}
                description={
                  hospital.locationApprox ? "Approximate: the directory only gives an area location for this hospital" : undefined
                }
              />
            )}
          </HStack>

          <VStack gap={1.5}>
            <Heading level={3} maxLines={2}>
              {hospital.name}
            </Heading>
            <HStack gap={1.5} align="center">
              <Icon icon={MapPin} size="sm" color="accent" className="shrink-0" />
              <Text type="supporting" weight="medium" maxLines={1}>
                {uniquePlace}
              </Text>
            </HStack>
          </VStack>

          {hospital.address && (
            <Text type="supporting" color="secondary" maxLines={2}>
              {hospital.address}
              {hospital.pincode && ` – ${hospital.pincode}`}
            </Text>
          )}

          {(tags.length > 0 || hospital.beds) && (
            <HStack gap={1.5} wrap="wrap" align="center" className="mt-auto">
              {hospital.beds && <Token label={`${hospital.beds} beds`} icon={<Icon icon={BedDouble} />} size="sm" />}
              {tags.slice(0, 3).map((t) => (
                <Token key={t} label={t} size="sm" />
              ))}
              {tags.length > 3 && (
                <Text type="supporting" color="secondary">
                  +{tags.length - 3}
                </Text>
              )}
            </HStack>
          )}
        </VStack>

        <HStack justify="between" align="center" gap={2} padding={3} className="border-t border-border bg-muted">
          <HStack gap={1}>
            <Button
              label="Directions"
              variant="ghost"
              size="sm"
              isIconOnly
              icon={<Icon icon={Navigation} />}
              href={directionsUrl(hospital)}
              target="_blank"
              rel="noreferrer"
              tooltip={`Directions to ${hospital.name}`}
            />
            {phone && (
              <Button
                label={`Call ${hospital.phone}`}
                variant="ghost"
                size="sm"
                isIconOnly
                icon={<Icon icon={Phone} />}
                href={`tel:${phone}`}
                tooltip={`Call ${hospital.phone}`}
              />
            )}
          </HStack>
          <Button
            label="View doctors"
            variant="primary"
            size="sm"
            endContent={<Icon icon={ArrowRight} />}
            onClick={() => onViewDoctors(hospital)}
          />
        </HStack>
      </VStack>
    </Card>
  );
}

function SkeletonCard({ index }) {
  return (
    <Card padding={0} className="overflow-hidden">
      <VStack gap={4} padding={5}>
        <Skeleton width={48} height={48} radius={3} index={index} />
        <VStack gap={2}>
          <Skeleton width="75%" height={18} index={index} />
          <Skeleton width="45%" height={12} index={index} />
        </VStack>
        <Skeleton width="100%" height={12} index={index} />
        <Skeleton width="30%" height={20} radius={4} index={index} />
      </VStack>
      <HStack justify="between" padding={3} className="border-t border-border bg-muted">
        <Skeleton width={64} height={28} radius={3} index={index} />
        <Skeleton width={112} height={28} radius={3} index={index} />
      </HStack>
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
