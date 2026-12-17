import { Counter, DoctorDocument, DoctorProfile } from "../db.js";

/**
 * Doctors who registered themselves for online consultations. They sit under a
 * pseudo-hospital with this id, so the existing fee quote, payment, booking and
 * consultation-room code can treat them like any other doctor.
 */
export const ONLINE_HOSPITAL_ID = "online";
export const ONLINE_HOSPITAL = { _id: ONLINE_HOSPITAL_ID, name: "Online consultation" };

// What a profile still needs before patients can see it (the form's required fields).
const REQUIRED_FIELDS = [
  ["fullName", "full name"],
  ["phone", "mobile number"],
  ["experienceYears", "years of experience"],
  ["languages", "languages"],
  ["specialization", "specialty"],
  ["qualification", "qualifications"],
  ["registrationNo", "registration number"],
  ["onlineFee", "video consultation fee"],
  ["timings", "time slots"],
];
const isFilled = (v) => (Array.isArray(v) ? v.length > 0 : v != null && String(v).trim() !== "");

/** "pending", "approved" or "rejected". Profiles from before approvals existed count as pending. */
export const approvalOf = (profile) => profile?.approval || "pending";

// Details an admin checks. Changing any of them after a review sends the profile back for review.
export const REVIEWED_FIELDS = ["fullName", "specialization", "qualification", "registrationNo"];

/** Labels of the required details a profile is missing, e.g. ["mobile number", "time slots"]. */
export const missingFields = (profile) => REQUIRED_FIELDS.filter(([key]) => !isFilled(profile?.[key])).map(([, label]) => label);

// Every registered doctor's unique, readable id: DOC-00001, DOC-00002, …
export const formatDoctorId = (n) => (n ? `DOC-${String(n).padStart(5, "0")}` : null);

/**
 * Gives a profile its doctor number if it doesn't have one yet (new registrations, and
 * profiles made before numbers existed). Numbers come from an atomic counter, so no two
 * doctors share one. Returns the profile with its number.
 */
export async function ensureDoctorNo(profile) {
  if (!profile || profile.doctorNo) return profile;
  const { seq } = await Counter.findOneAndUpdate({ _id: "doctorNo" }, { $inc: { seq: 1 } }, { upsert: true, new: true });
  const updated = await DoctorProfile.findOneAndUpdate(
    { _id: profile._id, doctorNo: { $exists: false } },
    { $set: { doctorNo: seq } },
    { new: true }
  ).lean();
  // If another request numbered it first, keep that number.
  return updated ?? (await DoctorProfile.findById(profile._id).lean());
}

// Both degree certificates must be on file before a doctor is listed or bookable.
export const REQUIRED_DEGREES = ["ug", "pg"];

/** { ug: boolean, pg: boolean } for one profile. */
export async function degreesOf(profileId) {
  const kinds = await DoctorDocument.distinct("kind", { profile: profileId });
  return Object.fromEntries(REQUIRED_DEGREES.map((k) => [k, kinds.includes(k)]));
}

// The slots a registered doctor can offer (India Standard Time).
export const DOCTOR_SLOTS = ["6AM-9AM", "9AM-12PM", "12PM-3PM", "3PM-6PM", "6PM-9PM", "9PM-11PM"];

const doctorName = (profile) =>
  `Dr. ${profile.fullName || [profile.user?.firstName, profile.user?.lastName].filter(Boolean).join(" ")}`.trim();

// A profile in the shape the doctors list and booking flow expect.
export function toDirectoryDoctor(profile) {
  return {
    id: String(profile._id),
    doctorId: formatDoctorId(profile.doctorNo),
    name: doctorName(profile),
    specialization: profile.specialization,
    qualification: profile.qualification,
    registrationNo: profile.registrationNo,
    experienceYears: profile.experienceYears ?? null,
    languages: profile.languages ?? [],
    about: profile.about || "",
    timings: DOCTOR_SLOTS.filter((s) => (profile.timings ?? []).includes(s)),
    fees: { offline: 0, online: profile.onlineFee },
    onlineOnly: true,
    // The sample doctor (SD-…) this profile was claimed from; the API strips it for non-admins.
    ...(profile.sampleId && { adminId: profile.sampleId }),
  };
}

// Listed doctors: active, with both degree certificates uploaded. Booking goes through
// this list too (via the fee quote), so an unlisted doctor can't be booked either.
export async function listOnlineDoctors() {
  return (await listedProfiles()).map(toDirectoryDoctor);
}

/**
 * For sample doctors who registered online (claimed their SD- id) and are listed:
 * a Map of sample id -> their online profile id. Server-side only; sample ids stay private.
 */
export async function listedSampleClaims() {
  const listed = await listedProfiles();
  return new Map(listed.filter((p) => p.sampleId).map((p) => [p.sampleId, String(p._id)]));
}

// Profiles patients can see and book: active, complete, with both certificates.
async function listedProfiles() {
  const complete = await DoctorDocument.aggregate([
    { $group: { _id: "$profile", kinds: { $addToSet: "$kind" } } },
    { $match: { kinds: { $all: REQUIRED_DEGREES } } },
  ]);
  const profiles = await DoctorProfile.find({ isActive: true, approval: "approved", _id: { $in: complete.map((c) => c._id) } })
    .populate("user", "firstName lastName")
    .sort({ createdAt: 1 })
    .lean();
  // Only complete profiles are listed; a profile claimed from a sample doctor may still be missing details.
  const ready = profiles.filter((p) => p.user && missingFields(p).length === 0);
  return Promise.all(ready.map(async (p) => (p.doctorNo ? p : { ...p, ...(await ensureDoctorNo(p)), user: p.user })));
}
