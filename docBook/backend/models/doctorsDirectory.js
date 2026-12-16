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
  const doctors = key
    ? listed[key].map((d) => ({ ...d, name: d.name.trim(), sample: true }))
    : sampleDoctorsFor(String(hospital._id));

  return { hospital, doctors };
}
