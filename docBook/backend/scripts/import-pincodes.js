/**
 * Imports the All India Pincode Directory (data.gov.in) as one point per pincode,
 * then places hospitals that lack a precise location at their pincode's point.
 *
 *   node scripts/import-pincodes.js --api [--dry-run]
 *
 * Each pincode's point is the median of its post offices' coordinates, so a few
 * misplaced offices don't drag it away. Needs DB_URL and DATA_GOV_API_KEY.
 */
import dotenv from "dotenv";
import mongoose from "mongoose";
import { Pincode } from "../models/pincode.js";
import { parseCoordinates, titleCase } from "../models/hospital.js";
import { fetchAllRecords, requireApiKey } from "./lib/datagov.js";
import { applyPincodeLocations } from "./lib/locations.js";

dotenv.config();

const RESOURCE_ID =
  process.env.DATA_GOV_PINCODE_RESOURCE_ID || "5c2f62fe-5afa-4119-a499-fec9d604d5bd";
const dryRun = process.argv.includes("--dry-run");

if (!process.argv.includes("--api")) {
  console.error("Usage: node scripts/import-pincodes.js --api [--dry-run]");
  process.exit(1);
}
requireApiKey();

const median = (values) => {
  const s = [...values].sort((a, b) => a - b);
  const mid = s.length >> 1;
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
};

async function main() {
  // pincode -> { lats, lngs, states, districts }
  const byPin = new Map();
  const stats = { offices: 0, withCoords: 0 };

  for await (const r of fetchAllRecords(RESOURCE_ID, { label: "post offices" })) {
    stats.offices++;
    const pin = String(r.pincode || "").match(/\b\d{6}\b/)?.[0];
    const point = parseCoordinates(undefined, r.latitude, r.longitude);
    if (stats.offices % 5000 === 0) process.stdout.write(`\r  ${stats.offices} post offices read…`);
    if (!pin || !point) continue;
    stats.withCoords++;

    const entry = byPin.get(pin) || { lats: [], lngs: [], states: new Map(), districts: new Map() };
    entry.lngs.push(point.coordinates[0]);
    entry.lats.push(point.coordinates[1]);
    entry.states.set(r.statename, (entry.states.get(r.statename) || 0) + 1);
    entry.districts.set(r.district, (entry.districts.get(r.district) || 0) + 1);
    byPin.set(pin, entry);
  }
  process.stdout.write("\n");

  const mostCommon = (m) => [...m].sort((a, b) => b[1] - a[1])[0]?.[0];
  const docs = [...byPin].map(([pincode, e]) => ({
    pincode,
    location: { type: "Point", coordinates: [median(e.lngs), median(e.lats)] },
    state: titleCase(mostCommon(e.states)),
    district: titleCase(mostCommon(e.districts)),
    offices: e.lats.length,
  }));

  console.log(`  post offices     ${stats.offices}`);
  console.log(`  with coordinates ${stats.withCoords}`);
  console.log(`  pincodes located ${docs.length}`);
  if (dryRun) return console.log("Dry run: nothing saved.");
  if (!docs.length) throw new Error("No pincode coordinates found; nothing saved.");

  if (!process.env.DB_URL) throw new Error("DB_URL is not set");
  await mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 20000 });
  await Pincode.syncIndexes();
  for (let i = 0; i < docs.length; i += 2000) {
    await Pincode.bulkWrite(
      docs.slice(i, i + 2000).map((d) => ({
        updateOne: { filter: { pincode: d.pincode }, update: { $set: d }, upsert: true },
      })),
      { ordered: false }
    );
  }
  console.log(`Saved ${docs.length} pincodes.`);

  await applyPincodeLocations();
}

main()
  .catch((err) => {
    console.error(`\nPincode import failed: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
