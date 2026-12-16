import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import { Hospital } from "./hospital.js";
import { sampleDoctorsFor } from "./sampleDoctors.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const doctorsPath = path.join(__dirname, "../woodland.json");

/**
 * The doctors listed for a hospital: the hand-made list in woodland.json when the
 * hospital is in it, otherwise a stable set of sample doctors.
 * Returns null when the id isn't a known hospital.
 */
export async function doctorsForHospital(hospitalId) {
  if (!mongoose.isValidObjectId(hospitalId)) return null;
  const hospital = await Hospital.findById(hospitalId, { name: 1 }).lean();
  if (!hospital) return null;

  const listed = JSON.parse(fs.readFileSync(doctorsPath, "utf8"));
  const key = Object.keys(listed).find(
    (k) => k.replace(/\s+,/g, ",").trim().toLowerCase() === hospital.name.toLowerCase()
  );
  const doctors = (
    key ? listed[key].map((d) => ({ ...d, name: d.name.trim(), sample: true })) : sampleDoctorsFor(String(hospital._id))
  ).map(withFees);

  return { hospital, doctors };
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
