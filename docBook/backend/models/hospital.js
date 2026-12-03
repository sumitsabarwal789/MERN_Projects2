import mongoose from "mongoose";

const hospitalSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: String, // e.g. Public/Government, Private
    careType: String, // e.g. Hospital, Clinic, Dispensary
    systemsOfMedicine: String, // e.g. Allopathy, Ayurveda
    address: String,
    town: String,
    district: String,
    state: { type: String, index: true },
    pincode: String,
    phone: String,
    emergencyPhone: String,
    email: String,
    website: String,
    specialties: [String],
    facilities: [String],
    beds: Number,
    image: String,
    // GeoJSON point: [longitude, latitude]. Missing for rows without valid coordinates.
    location: {
      type: { type: String, enum: ["Point"] },
      coordinates: { type: [Number], default: undefined },
    },
    // True when the coordinates are a shared city/area centre rather than the hospital itself.
    locationApprox: Boolean,
    locationSource: String, // "pincode" when placed at the pincode's point
    stateId: String, // source's numeric state code, used to fix mislabelled states
    source: { type: String, default: "nhp" },
    sourceId: { type: String, index: true },
  },
  { timestamps: true }
);

hospitalSchema.index({ location: "2dsphere" }, { sparse: true });
hospitalSchema.index({ state: 1, district: 1 });
hospitalSchema.index({ source: 1, sourceId: 1 }, { unique: true, sparse: true });

export const Hospital = mongoose.model("Hospital", hospitalSchema);

/* ---------- Normalisation helpers shared by the importer and the seed ---------- */

const SMALL_WORDS = new Set(["and", "of", "the", "&"]);

export const titleCase = (value) =>
  String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .split(" ")
    .map((w, i) =>
      i > 0 && SMALL_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join(" ");

const clean = (value) => {
  const s = String(value ?? "")
    .replace(/\\[nrt]/g, " ") // literal backslash-n sequences left in the source text
    .replace(/\s+/g, " ")
    .replace(/^[\s,]+|[\s,]+$/g, "");
  return !s || /^(na|n\/a|nil|null|none|0|-|\.)$/i.test(s) ? undefined : s;
};

const list = (value) =>
  (clean(value) || "")
    .split(/[,;|]/)
    .map((s) => s.trim())
    .filter(Boolean);

// India's bounding box, to drop swapped or garbage coordinates.
const inIndia = (lat, lng) => lat >= 6 && lat <= 37.5 && lng >= 68 && lng <= 97.5;

export function parseCoordinates(value, latValue, lngValue) {
  let lat;
  let lng;
  if (clean(latValue) && clean(lngValue)) {
    lat = parseFloat(latValue);
    lng = parseFloat(lngValue);
  } else if (clean(value)) {
    const nums = String(value).match(/-?\d+(\.\d+)?/g);
    if (nums?.length >= 2) [lat, lng] = nums.map(Number);
  }
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  if (!inIndia(lat, lng) && inIndia(lng, lat)) [lat, lng] = [lng, lat];
  if (!inIndia(lat, lng)) return undefined;
  return { type: "Point", coordinates: [lng, lat] };
}

/**
 * Header aliases for the National Hospital Directory CSV.
 * Matching ignores case, spaces and underscores, so "Hospital_Name",
 * "hospital name" and "HospitalName" all map to `name`.
 */
const ALIASES = {
  sourceId: ["sr_no", "srno", "s_no", "id"],
  name: ["hospital_name", "facility_name", "name"],
  category: ["hospital_category", "category"],
  careType: ["hospital_care_type", "care_type"],
  systemsOfMedicine: ["discipline_systems_of_medicine", "systems_of_medicine"],
  address: ["address_original_first_line", "address", "location"],
  town: ["town", "city", "subtown"],
  district: ["district", "district_name"],
  subdistrict: ["subdistrict", "sub_district"],
  state: ["state", "state_name"],
  stateId: ["state_id"],
  pincode: ["pincode", "pin_code", "pin"],
  phone: ["telephone", "mobile_number", "phone"],
  mobile: ["mobile_number"],
  emergencyPhone: ["emergency_num", "emergency_number"],
  email: ["hospital_primary_email_id", "email"],
  website: ["website"],
  specialties: ["specialties", "specialities"],
  facilities: ["facilities"],
  beds: ["total_num_beds", "number_of_beds", "beds"],
  coordinates: ["location_coordinates", "coordinates"],
  latitude: ["latitude", "lat"],
  longitude: ["longitude", "long", "lng"],
};

const keyOf = (h) => String(h).toLowerCase().replace(/[^a-z0-9]/g, "");

export function buildHeaderMap(headers) {
  const byKey = new Map(headers.map((h) => [keyOf(h), h]));
  const map = {};
  for (const [field, aliases] of Object.entries(ALIASES)) {
    const hit = aliases.map(keyOf).find((a) => byKey.has(a));
    if (hit) map[field] = byKey.get(hit);
  }
  return map;
}

export function normaliseRow(row, map) {
  const get = (field) => (map[field] ? clean(row[map[field]]) : undefined);
  const name = get("name");
  const state = get("state");
  if (!name || !state) return null;

  const pincode = (get("pincode") || "").match(/\b\d{6}\b/)?.[0];
  const beds = parseInt(get("beds"), 10);
  const phone = get("phone") || get("mobile");

  return {
    name: name.replace(/\s+/g, " "),
    category: get("category"),
    careType: get("careType"),
    systemsOfMedicine: get("systemsOfMedicine"),
    address: get("address"),
    town: get("town") ? titleCase(get("town")) : undefined,
    district: get("district") ? titleCase(get("district")) : get("subdistrict") ? titleCase(get("subdistrict")) : undefined,
    state: titleCase(state),
    pincode,
    phone,
    emergencyPhone: get("emergencyPhone"),
    email: get("email"),
    website: get("website"),
    specialties: list(get("specialties")),
    facilities: list(get("facilities")),
    beds: Number.isFinite(beds) && beds > 0 ? beds : undefined,
    location: parseCoordinates(get("coordinates"), get("latitude"), get("longitude")),
    stateId: get("stateId"),
    source: "nhp",
    // Fall back to a stable key so re-running the import updates instead of duplicating.
    sourceId:
      get("sourceId") ||
      keyOf(`${name}|${get("district") || ""}|${state}|${pincode || ""}`),
  };
}

/** Drops undefined/empty values so they aren't written to MongoDB. */
export const compact = (doc) =>
  Object.fromEntries(
    Object.entries(doc).filter(
      ([, v]) => v !== undefined && !(Array.isArray(v) && v.length === 0)
    )
  );
