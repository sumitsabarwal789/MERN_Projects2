/**
 * Imports the National Hospital Directory (data.gov.in) into MongoDB,
 * either straight from the data.gov.in API or from the downloaded CSV.
 *
 *   node scripts/import-hospitals.js --api            [--replace] [--dry-run]
 *   node scripts/import-hospitals.js <path-to-csv>    [--replace] [--dry-run]
 *
 *   --api       fetch from api.data.gov.in (needs DATA_GOV_API_KEY)
 *   --replace   delete previously imported directory rows first
 *   --dry-run   fetch/parse and report, without touching the database
 *
 * Re-running is safe: rows are upserted by their serial number.
 * Reads DB_URL, DATA_GOV_API_KEY and optionally DATA_GOV_RESOURCE_ID from the
 * environment (or backend/.env).
 */
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { parse } from "csv-parse";
import {
  Hospital,
  buildHeaderMap,
  normaliseRow,
  compact,
} from "../models/hospital.js";
import { fetchAllRecords, requireApiKey } from "./lib/datagov.js";
import { applyPincodeLocations } from "./lib/locations.js";

dotenv.config();

const args = process.argv.slice(2);
const fromApi = args.includes("--api");
const file = args.find((a) => !a.startsWith("--"));
const replace = args.includes("--replace");
const dryRun = args.includes("--dry-run");
const BATCH = 1000;

// "National Hospital Directory with Geo Code and additional parameters"
const RESOURCE_ID =
  process.env.DATA_GOV_RESOURCE_ID || "98fa254e-c5f8-4910-a19b-4828939b477d";

const usage =
  "Usage:\n" +
  "  node scripts/import-hospitals.js --api [--replace] [--dry-run]\n" +
  "  node scripts/import-hospitals.js <file.csv> [--replace] [--dry-run]";

if (!fromApi && !file) {
  console.error(usage);
  process.exit(1);
}
if (!fromApi && !fs.existsSync(file)) {
  console.error(`File not found: ${path.resolve(file)}`);
  process.exit(1);
}
if (fromApi) requireApiKey();

/* ---------- Sources: each yields plain row objects ---------- */

async function* csvRows(csvPath) {
  yield* fs.createReadStream(csvPath).pipe(
    parse({
      columns: true,
      bom: true,
      trim: true,
      skip_empty_lines: true,
      relax_column_count: true,
      relax_quotes: true,
    })
  );
}

function apiRows() {
  return fetchAllRecords(RESOURCE_ID, { label: "hospitals" });
}

/* ---------- Post-import data fixes ---------- */

/**
 * A few rows put a district in the State field (e.g. "North Twenty Four Parganas").
 * Such a row still carries its State_ID, so give it the state name used by most
 * rows with that id. Only rare names are corrected, so real states that share an
 * id with another (like Telangana, formed from Andhra Pradesh) are never renamed.
 */
async function fixMislabelledStates() {
  const groups = await Hospital.aggregate([
    { $match: { source: "nhp", stateId: { $nin: [null, ""] } } },
    { $group: { _id: { id: "$stateId", state: "$state" }, n: { $sum: 1 } } },
  ]);
  const totalByState = new Map();
  const byId = new Map();
  for (const { _id, n } of groups) {
    totalByState.set(_id.state, (totalByState.get(_id.state) || 0) + n);
    byId.set(_id.id, [...(byId.get(_id.id) || []), { state: _id.state, n }]);
  }
  for (const [id, names] of byId) {
    names.sort((a, b) => b.n - a.n);
    const [main, ...others] = names;
    for (const other of others) {
      if (totalByState.get(other.state) >= 5 || main.n < 50) continue;
      await Hospital.updateMany(
        { source: "nhp", stateId: id, state: other.state },
        { $set: { state: main.state } }
      );
      console.log(`Fixed state "${other.state}" -> "${main.state}" (${other.n} rows, State_ID ${id})`);
    }
  }
}

/**
 * Many rows were geocoded to a city or area centre, so several hospitals share
 * exactly the same point. Flag those so the UI shows distances as approximate.
 */
async function markApproximateLocations() {
  await Hospital.updateMany({ source: "nhp" }, { $unset: { locationApprox: 1 } });
  const shared = await Hospital.aggregate([
    { $match: { source: "nhp", "location.coordinates": { $exists: true } } },
    { $group: { _id: "$location.coordinates", n: { $sum: 1 }, ids: { $push: "$_id" } } },
    { $match: { n: { $gte: 3 } } },
  ]);
  const ids = shared.flatMap((g) => g.ids);
  for (let i = 0; i < ids.length; i += 5000) {
    await Hospital.updateMany(
      { _id: { $in: ids.slice(i, i + 5000) } },
      { $set: { locationApprox: true } }
    );
  }
  console.log(`Marked ${ids.length} hospitals at ${shared.length} shared points as approximate locations.`);
}

/* ---------- Import ---------- */

const stats = { rows: 0, imported: 0, skipped: 0, withLocation: 0 };
const states = new Map();
let headerMap = null;
let batch = [];

async function flush() {
  if (!batch.length || dryRun) return (batch = []);
  const ops = batch.map((doc) => ({
    updateOne: {
      filter: { source: "nhp", sourceId: doc.sourceId },
      update: {
        $set: doc,
        // Derived fields are recomputed after every import.
        $unset: {
          locationApprox: 1,
          locationSource: 1,
          ...(doc.location ? {} : { location: 1 }),
        },
      },
      upsert: true,
    },
  }));
  batch = [];
  await Hospital.bulkWrite(ops, { ordered: false });
}

async function main() {
  if (!dryRun) {
    if (!process.env.DB_URL) throw new Error("DB_URL is not set");
    await mongoose.connect(process.env.DB_URL, { serverSelectionTimeoutMS: 20000 });
    await Hospital.syncIndexes();
  }

  const source = fromApi ? apiRows() : csvRows(file);
  console.log(`Importing from ${fromApi ? "the data.gov.in API" : file}${dryRun ? " (dry run)" : ""}`);

  for await (const row of source) {
    if (!headerMap) {
      headerMap = buildHeaderMap(Object.keys(row));
      console.log("Field mapping:");
      for (const [field, header] of Object.entries(headerMap)) {
        console.log(`  ${field.padEnd(18)} <- ${header}`);
      }
      if (!headerMap.name || !headerMap.state) {
        throw new Error(
          "Couldn't find the hospital name and state fields. " +
            `Fields found: ${Object.keys(row).join(", ")}`
        );
      }
      // Only clear old rows once we know the new data is usable.
      if (replace && !dryRun) {
        const { deletedCount } = await Hospital.deleteMany({ source: "nhp" });
        console.log(`Removed ${deletedCount} previously imported hospitals.`);
      }
    }

    stats.rows++;
    const doc = normaliseRow(row, headerMap);
    if (!doc) {
      stats.skipped++;
      continue;
    }
    stats.imported++;
    if (doc.location) stats.withLocation++;
    states.set(doc.state, (states.get(doc.state) || 0) + 1);
    batch.push(compact(doc));
    if (batch.length >= BATCH) {
      await flush();
      process.stdout.write(`\r  ${stats.imported} hospitals processed…`);
    }
  }
  await flush();
  process.stdout.write("\n");

  if (stats.rows === 0) {
    throw new Error(
      fromApi
        ? "The API returned no hospitals."
        : `No rows found in ${file}. The file is empty or isn't the hospital directory CSV. Download it again from data.gov.in.`
    );
  }

  if (!dryRun && stats.imported > 0) {
    await fixMislabelledStates();
    await markApproximateLocations();
    await applyPincodeLocations();

    // The bundled sample hospitals are no longer needed once real data is in.
    const { deletedCount } = await Hospital.deleteMany({ source: "sample" });
    if (deletedCount) console.log(`Removed ${deletedCount} bundled sample hospitals.`);
  }

  console.log(`\n${dryRun ? "Dry run: " : ""}done.`);
  console.log(`  rows read        ${stats.rows}`);
  console.log(`  imported         ${stats.imported}`);
  console.log(`  skipped          ${stats.skipped} (no name or state)`);
  console.log(`  with coordinates ${stats.withLocation}`);
  console.log(`  states           ${states.size}`);
}

main()
  .catch((err) => {
    console.error(`\nImport failed: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
