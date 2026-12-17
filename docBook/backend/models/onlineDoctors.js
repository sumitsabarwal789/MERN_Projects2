import { Counter, DoctorDocument, DoctorProfile } from "../db.js";

/**
 * Doctors who registered themselves for online consultations. They sit under a
 * pseudo-hospital with this id, so the existing fee quote, payment, booking and
 * consultation-room code can treat them like any other doctor.
 */
export const ONLINE_HOSPITAL_ID = "online";
export const ONLINE_HOSPITAL = { _id: ONLINE_HOSPITAL_ID, name: "Online consultation" };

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
    timings: DOCTOR_SLOTS.filter((s) => profile.timings.includes(s)),
    fees: { offline: 0, online: profile.onlineFee },
    onlineOnly: true,
  };
}

// Listed doctors: active, with both degree certificates uploaded. Booking goes through
// this list too (via the fee quote), so an unlisted doctor can't be booked either.
export async function listOnlineDoctors() {
  const complete = await DoctorDocument.aggregate([
    { $group: { _id: "$profile", kinds: { $addToSet: "$kind" } } },
    { $match: { kinds: { $all: REQUIRED_DEGREES } } },
  ]);
  const profiles = await DoctorProfile.find({ isActive: true, _id: { $in: complete.map((c) => c._id) } })
    .populate("user", "firstName lastName")
    .sort({ createdAt: 1 })
    .lean();
  const numbered = await Promise.all(profiles.filter((p) => p.user).map(async (p) => (p.doctorNo ? p : { ...p, ...(await ensureDoctorNo(p)), user: p.user })));
  return numbered.map(toDirectoryDoctor);
}
