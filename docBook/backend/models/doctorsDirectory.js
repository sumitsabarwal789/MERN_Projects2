import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import { Hospital } from "./hospital.js";
import { samplePoolDoctor, sampleDoctorsFor } from "./sampleDoctors.js";
import { ONLINE_HOSPITAL, ONLINE_HOSPITAL_ID, listOnlineDoctors, listedSampleClaims } from "./onlineDoctors.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const doctorsPath = path.join(__dirname, "../woodland.json");

/**
 * The doctors listed for a hospital: the hand-made list in woodland.json when the
 * hospital is in it, otherwise a stable set of sample doctors.
 * The id "online" lists the doctors who registered for online consultations.
 * Returns null when the id isn't a known hospital.
 */
export async function doctorsForHospital(hospitalId) {
  if (hospitalId === ONLINE_HOSPITAL_ID) {
    return { hospital: ONLINE_HOSPITAL, doctors: (await listOnlineDoctors()).map(withFees), sample: false };
  }
  if (!mongoose.isValidObjectId(hospitalId)) return null;
  const hospital = await Hospital.findById(hospitalId, { name: 1 }).lean();
  if (!hospital) return null;

  const listed = JSON.parse(fs.readFileSync(doctorsPath, "utf8"));
  const key = Object.keys(listed).find(
    (k) => k.replace(/\s+,/g, ",").trim().toLowerCase() === hospital.name.toLowerCase()
  );
  const claims = await listedSampleClaims();
  const doctors = (
    key ? listed[key].map((d) => ({ ...d, name: d.name.trim(), sample: true })) : sampleDoctorsFor(String(hospital._id))
  )
    .map(withFees)
    .map((d) => withoutOnline(d, claims.get(d.adminId)));

  return { hospital, doctors, sample: true };
}

/**
 * Sample doctors give hospital visits only: their video fee is 0, so the fee quote (and
 * with it payment) refuses an online booking. One who registered online is booked over
 * video through their online profile instead, whose id is given as onlineDoctorId.
 */
function withoutOnline(doctor, onlineProfileId) {
  return {
    ...doctor,
    fees: { ...doctor.fees, online: 0 },
    ...(onlineProfileId && { onlineDoctorId: onlineProfileId }),
  };
}

/**
 * A sample doctor by their admin id (SD-…): a placeholder doctor or one listed by hand in
 * woodland.json. Returns { name, specialization, qualification, timings, fees } or null.
 */
export function findSampleDoctor(adminId) {
  const id = String(adminId || "").trim().toUpperCase();
  const listed = JSON.parse(fs.readFileSync(doctorsPath, "utf8"));
  const found = Object.values(listed).flat().find((d) => d.adminId === id) || samplePoolDoctor(id);
  return found ? withFees({ ...found, name: found.name.trim() }) : null;
}

export const MODES = ["offline", "online"];

const roundTo = (n, step) => Math.round(n / step) * step;

/**
 * Every doctor has two fees: one for a visit at the hospital (offline) and one for a
 * video consultation (online). When the data only has a hospital fee, the online fee
 * defaults to about 80% of it, rounded to ₹50 (never below ₹200).
 */
function withFees(doctor) {
  const offline = Number(doctor.fees?.offline ?? doctor.fee) || 0;
  const online = Number(doctor.fees?.online ?? doctor.onlineFee) || Math.max(200, roundTo(offline * 0.8, 50));
  const { onlineFee: _drop, ...rest } = doctor;
  return { ...rest, fee: offline, fees: { offline, online } };
}

/** The fee for one doctor and mode, worked out on the server. Null if the pair is unknown. */
export async function quoteFee(hospitalId, doctorId, mode) {
  if (!MODES.includes(mode)) return null;
  const found = await doctorsForHospital(hospitalId);
  const doctor = found?.doctors.find((d) => String(d.id) === String(doctorId));
  if (!doctor || !(doctor.fees[mode] > 0)) return null;
  return { hospital: found.hospital, doctor, mode, fee: doctor.fees[mode] };
}
