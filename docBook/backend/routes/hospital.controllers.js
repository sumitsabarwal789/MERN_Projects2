import express from "express";
import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import { fileURLToPath } from "url";
import "../db.js"; // ensures the MongoDB connection is opened
import { Hospital, titleCase } from "../models/hospital.js";
import { doctorsForHospital } from "../models/doctorsDirectory.js";
import { forViewer, isAdminRequest } from "../lib/admin.js";

const router = express.Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const listPath = path.join(__dirname, "../list.json");
const doctorsPath = path.join(__dirname, "../woodland.json");

const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

/* ---------- Seed: until the real directory is imported, load the bundled hospitals ---------- */

async function seedIfEmpty() {
  await Hospital.syncIndexes();
  if ((await Hospital.estimatedDocumentCount()) > 0) return;
  const { hospitals } = readJson(listPath);
  await Hospital.insertMany(
    hospitals.map((h, i) => ({
      name: h.facility_name.replace(/\s+,/g, ",").trim(),
      category: h.category,
      district: titleCase(h.district),
      state: "Meghalaya",
      pincode: h.pin_code,
      phone: h.mobile_number,
      image: h.image,
      source: "sample",
      sourceId: String(i + 1),
    }))
  );
  console.log(
    `Seeded ${hospitals.length} bundled hospitals. Import the National Hospital Directory for all-India data.`
  );
}

mongoose.connection
  .asPromise()
  .then(seedIfEmpty)
  .catch((err) => console.error("Hospital seed failed:", err.message));

/* ---------- Helpers ---------- */

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const num = (v) => (v === undefined || v === "" ? NaN : Number(v));

const PUBLIC_FIELDS = {
  name: 1,
  category: 1,
  careType: 1,
  systemsOfMedicine: 1,
  address: 1,
  town: 1,
  district: 1,
  state: 1,
  pincode: 1,
  phone: 1,
  emergencyPhone: 1,
  website: 1,
  specialties: 1,
  beds: 1,
  image: 1,
  location: 1,
  locationApprox: 1,
  distance: 1,
};

/* ---------- Routes ---------- */

// GET /api/hospitals?q=&state=&city=&lat=&lng=&radius=&page=&limit=
router.get("/hospitals", async (req, res) => {
  try {
    const { q = "", state, city } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const lat = num(req.query.lat);
    const lng = num(req.query.lng);
    const radiusKm = Math.min(500, Math.max(1, num(req.query.radius) || 25));
    const nearMe = Number.isFinite(lat) && Number.isFinite(lng);

    const match = {};
    if (state) match.state = String(state);
    if (city) match.district = String(city);
    const term = String(q).trim().slice(0, 100);
    if (term) {
      const rx = new RegExp(escapeRegex(term), "i");
      match.$or = [
        { name: rx },
        { district: rx },
        { town: rx },
        { address: rx },
        { pincode: rx },
        { specialties: rx },
      ];
    }

    const first = nearMe
      ? [
          {
            $geoNear: {
              near: { type: "Point", coordinates: [lng, lat] },
              distanceField: "distance",
              maxDistance: radiusKm * 1000,
              spherical: true,
              query: match,
            },
          },
          // Exact locations first: approximate ones sit on an area centre, so their
          // distance says little about how near they really are.
          { $sort: { locationApprox: 1, distance: 1 } },
        ]
      : [{ $match: match }, { $sort: { name: 1 } }];

    const [result] = await Hospital.aggregate([
      ...first,
      {
        $facet: {
          items: [
            { $skip: (page - 1) * limit },
            { $limit: limit },
            { $project: PUBLIC_FIELDS },
          ],
          total: [{ $count: "n" }],
        },
      },
    ]);

    const total = result.total[0]?.n || 0;
    res.json({
      items: result.items,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("Hospital search failed:", err);
    res.status(500).json({ error: "Hospital search failed" });
  }
});

// GET /api/hospitals/states -> [{ name, count }]
router.get("/hospitals/states", async (req, res) => {
  try {
    const rows = await Hospital.aggregate([
      { $match: { state: { $nin: [null, ""] } } },
      { $group: { _id: "$state", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    res.json(rows.map((r) => ({ name: r._id, count: r.count })));
  } catch {
    res.status(500).json({ error: "Failed to load states" });
  }
});

// GET /api/hospitals/cities?state= -> [{ name, count }]  (cities are districts)
router.get("/hospitals/cities", async (req, res) => {
  try {
    const match = { district: { $nin: [null, ""] } };
    if (req.query.state) match.state = String(req.query.state);
    const rows = await Hospital.aggregate([
      { $match: match },
      { $group: { _id: "$district", count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]);
    res.json(rows.map((r) => ({ name: r._id, count: r.count })));
  } catch {
    res.status(500).json({ error: "Failed to load cities" });
  }
});

// GET /api/hospitals/:id
router.get("/hospitals/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "Invalid hospital id" });
  }
  const hospital = await Hospital.findById(req.params.id, PUBLIC_FIELDS).lean();
  if (!hospital) return res.status(404).json({ error: "Hospital not found" });
  res.json(hospital);
});

// GET /api/hospitals/:id/doctors -> { hospital, doctors, sample }
// The id "online" lists doctors who registered for online consultations (not sample data).
router.get("/hospitals/:id/doctors", async (req, res) => {
  const found = await doctorsForHospital(req.params.id).catch(() => null);
  if (!found) return res.status(404).json({ error: "Hospital not found" });
  const { hospital, doctors, sample } = found;
  // Sample doctors' ids (adminId) are for admins only.
  res.json({ hospital, doctors: forViewer(doctors, await isAdminRequest(req)), sample });
});

/* ---------- Legacy endpoints (kept for older clients) ---------- */

router.get("/data", (req, res) => {
  try {
    res.json(readJson(listPath));
  } catch {
    res.status(500).json({ error: "Failed to read hospital list" });
  }
});

router.get("/doctors", async (req, res) => {
  try {
    const listed = readJson(doctorsPath);
    const isAdmin = await isAdminRequest(req);
    res.json(Object.fromEntries(Object.entries(listed).map(([k, docs]) => [k, forViewer(docs, isAdmin)])));
  } catch {
    res.status(500).json({ error: "Failed to read doctors" });
  }
});

export default router;
