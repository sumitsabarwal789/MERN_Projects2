import express from "express";
import z from "zod";
import { Booking, DoctorDocument, DoctorProfile } from "../db.js";
import jwtMiddleware from "../middleware.js";
import {
  DOCTOR_SLOTS,
  ONLINE_HOSPITAL_ID,
  REVIEWED_FIELDS,
  approvalOf,
  degreesOf,
  ensureDoctorNo,
  formatDoctorId,
  missingFields,
} from "../models/onlineDoctors.js";
import { sendDocument } from "../lib/sendDocument.js";
import { findSampleDoctor } from "../models/doctorsDirectory.js";
import { consultStatus } from "../lib/consultWindow.js";
import { activeRoomCode } from "../consult.js";

const router = express.Router();

const profileBody = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, "Enter your full name")
    .max(80, "Name is too long")
    .transform((n) => n.replace(/^dr\.?\s+/i, "")), // "Dr." is added for patients
  phone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a 10-digit mobile number"),
  experienceYears: z.coerce
    .number({ invalid_type_error: "Enter your years of experience" })
    .int("Use whole years")
    .min(0, "Experience can't be negative")
    .max(70, "Check your years of experience"),
  languages: z
    .array(z.string().trim().min(2).max(30))
    .min(1, "Add at least one language you consult in")
    .max(10, "Ten languages at most"),
  about: z.string().trim().max(500, "Keep it under 500 characters").optional().default(""), // the only optional field
  specialization: z.string().trim().min(2, "Enter your specialty").max(80),
  qualification: z.string().trim().min(2, "Enter your qualifications").max(120),
  registrationNo: z
    .string()
    .trim()
    .min(3, "Enter your medical registration number")
    .max(40)
    .regex(/^[A-Za-z0-9/ .-]+$/, "Use letters, numbers, spaces, / . or - only"),
  onlineFee: z.coerce
    .number({ invalid_type_error: "Enter a fee in rupees" })
    .int("Use a whole number of rupees")
    .min(100, "The fee must be at least ₹100")
    .max(10000, "The fee can be at most ₹10,000"),
  timings: z
    .array(z.enum(DOCTOR_SLOTS, { errorMap: () => ({ message: "Pick slots from the list" }) }))
    .min(1, "Pick at least one time slot")
    .max(DOCTOR_SLOTS.length),
  isActive: z.boolean().optional(),
});

// The profile as the doctor sees it: numbered, with which degree certificates are on file.
const withDegrees = async (profile) => {
  const p = await ensureDoctorNo(profile);
  return p && { ...publicProfile(p), degrees: await degreesOf(p._id), missing: missingFields(p) };
};

const publicProfile = (p) =>
  p && {
    id: String(p._id),
    doctorId: formatDoctorId(p.doctorNo),
    sampleId: p.sampleId || null,
    fullName: p.fullName || "",
    phone: p.phone || "",
    experienceYears: p.experienceYears ?? null,
    languages: p.languages ?? [],
    about: p.about || "",
    specialization: p.specialization,
    qualification: p.qualification,
    registrationNo: p.registrationNo,
    onlineFee: p.onlineFee ?? null,
    timings: p.timings ?? [],
    isActive: p.isActive,
    approval: approvalOf(p),
    reviewNote: approvalOf(p) === "rejected" ? p.reviewNote || "" : "",
    reviewedAt: p.reviewedAt || null,
  };

// Back to the review queue: after a rejected doctor edits anything, or after an approved
// doctor changes a detail an admin checked (or replaces a certificate).
const backToPending = { approval: "pending", reviewNote: "", reviewedAt: null, reviewedBy: null };
const needsReReview = (before, next) => {
  const state = approvalOf(before);
  if (state === "rejected") return true;
  if (state !== "approved") return false;
  return REVIEWED_FIELDS.some((k) => String(before[k] ?? "").trim() !== String(next[k] ?? "").trim());
};

// The signed-in user's doctor profile, or null if they haven't registered.
// accountName pre-fills the name field on the registration form.
router.get("/doctor/profile", jwtMiddleware, async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id }).lean();
  const accountName = [req.user.firstName, req.user.lastName].filter(Boolean).join(" ");
  res.json({ profile: await withDegrees(profile), slots: DOCTOR_SLOTS, accountName });
});

/**
 * Register using an existing sample doctor id (SD-…). The profile starts from that sample
 * doctor's details; anything missing can be filled in later. Sample ids only, once each.
 */
router.post("/doctor/profile/claim", jwtMiddleware, async (req, res) => {
  const sampleId = String(req.body?.sampleId || "").trim().toUpperCase();
  if (/^DOC-\d+$/.test(sampleId)) {
    return res.status(400).json({ msg: "Only sample doctor IDs (they start with SD-) can be used here." });
  }
  if (!/^SD-\d{4}$/.test(sampleId)) {
    return res.status(400).json({ msg: "Enter a sample doctor ID like SD-0001." });
  }
  const sample = findSampleDoctor(sampleId);
  if (!sample) return res.status(404).json({ msg: "There's no sample doctor with that ID. Check it and try again." });

  if (await DoctorProfile.exists({ user: req.user._id })) {
    return res.status(409).json({ msg: "This account is already registered as a doctor." });
  }
  if (await DoctorProfile.exists({ sampleId })) {
    return res.status(409).json({ msg: "That doctor ID has already been used to register." });
  }

  const fee = Number(sample.fees?.online) || null;
  try {
    const created = await DoctorProfile.create({
      user: req.user._id,
      sampleId,
      fullName: sample.name.replace(/^dr\.?\s+/i, "").trim(),
      specialization: sample.specialization || undefined,
      qualification: sample.qualification || undefined,
      onlineFee: fee && fee >= 100 && fee <= 10000 ? fee : undefined,
      // Only slots the online schedule offers carry over; the rest are picked later.
      timings: DOCTOR_SLOTS.filter((s) => (sample.timings ?? []).includes(s)),
      isActive: true,
    });
    res.status(201).json({ profile: await withDegrees(created.toObject()) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ msg: "That doctor ID or this account is already registered." });
    }
    console.error("Error claiming sample doctor:", err);
    res.status(500).json({ msg: "Couldn't register you. Please try again." });
  }
});

// Pause or resume bookings without resubmitting the whole profile.
router.patch("/doctor/profile/active", jwtMiddleware, async (req, res) => {
  const parsed = z.object({ isActive: z.boolean() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ msg: "Say whether to list you or not." });
  const profile = await DoctorProfile.findOneAndUpdate(
    { user: req.user._id },
    { $set: { isActive: parsed.data.isActive } },
    { new: true }
  ).lean();
  if (!profile) return res.status(404).json({ msg: "Register as a doctor first." });
  res.json({ profile: await withDegrees(profile) });
});

// Register, or update an existing registration. Goes live straight away.
router.put("/doctor/profile", jwtMiddleware, async (req, res) => {
  const parsed = profileBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      msg: parsed.error.errors[0]?.message || "Check the form and try again.",
      errors: parsed.error.errors.map((e) => ({ field: e.path[0], message: e.message })),
    });
  }
  try {
    const before = await DoctorProfile.findOne({ user: req.user._id }).lean();
    const profile = await DoctorProfile.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          ...parsed.data,
          timings: [...new Set(parsed.data.timings)],
          languages: [...new Set(parsed.data.languages.map((l) => l[0].toUpperCase() + l.slice(1)))],
          ...(before && needsReReview(before, parsed.data) && backToPending),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();
    res.json({ profile: await withDegrees(profile) });
  } catch (err) {
    console.error("Error saving doctor profile:", err);
    res.status(500).json({ msg: "Couldn't save your profile. Please try again." });
  }
});

// The video consultations booked with the signed-in doctor. While a patient has
// their room open, `roomCode` holds the key the doctor joins with.
router.get("/doctor/consultations", jwtMiddleware, async (req, res) => {
  const profile = await DoctorProfile.findOne({ user: req.user._id }).lean();
  if (!profile) return res.status(404).json({ msg: "Register as a doctor first." });
  try {
    const bookings = await Booking.find({
      hospitalId: ONLINE_HOSPITAL_ID,
      doctorId: String(profile._id),
      mode: "online",
      status: "confirmed",
    })
      .sort({ date: 1, createdAt: 1 })
      .limit(200)
      .lean();
    const now = new Date();
    res.json({
      consultations: bookings.map((b) => {
        const status = consultStatus(b.date, b.time, now);
        return {
          id: String(b._id),
          date: b.date,
          time: b.time,
          fee: b.fee,
          patientName: b.patient?.fullname || "",
          patientAge: b.patient?.age ?? null,
          status,
          // The key is shown only during the slot, while the patient's room is open.
          roomCode: status === "open" ? activeRoomCode(b._id) : null,
        };
      }),
    });
  } catch (err) {
    console.error("Error loading consultations:", err);
    res.status(500).json({ msg: "Couldn't load your consultations." });
  }
});

/* ---------- Degree certificates (UG and PG) ---------- */

const DOC_KINDS = ["ug", "pg"];
const MAX_DOC_BYTES = 5 * 1024 * 1024;

// What the bytes really are, from their signature: never trust the file name or Content-Type.
function sniffType(buf) {
  if (buf.length > 4 && buf.subarray(0, 5).toString("latin1") === "%PDF-") return { mimeType: "application/pdf", ext: "pdf" };
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { mimeType: "image/jpeg", ext: "jpg" };
  return null;
}

const documentInfo = (d) => ({ kind: d.kind, filename: d.filename, mimeType: d.mimeType, size: d.size, uploadedAt: d.updatedAt });

async function ownProfile(req, res) {
  const profile = await DoctorProfile.findOne({ user: req.user._id }, { _id: 1, approval: 1 }).lean();
  if (!profile) res.status(404).json({ msg: "Register as a doctor first." });
  return profile;
}

const checkKind = (req, res, next) =>
  DOC_KINDS.includes(req.params.kind) ? next() : res.status(404).json({ msg: "Upload a UG or PG degree." });

// Which certificates the doctor has uploaded (no file contents).
router.get("/doctor/documents", jwtMiddleware, async (req, res) => {
  const profile = await ownProfile(req, res);
  if (!profile) return;
  const docs = await DoctorDocument.find({ profile: profile._id }, { data: 0 }).lean();
  res.json({ documents: docs.map(documentInfo) });
});

// Upload or replace one certificate. The body is the file itself; its name comes in X-File-Name.
router.put(
  "/doctor/documents/:kind",
  checkKind,
  jwtMiddleware,
  express.raw({ type: () => true, limit: MAX_DOC_BYTES }),
  async (req, res) => {
    const profile = await ownProfile(req, res);
    if (!profile) return;
    const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
    if (!buf.length) return res.status(400).json({ msg: "Choose a file to upload." });
    const type = sniffType(buf);
    if (!type) return res.status(415).json({ msg: "Upload a PDF or a JPG/JPEG image." });

    let name = "";
    try {
      name = decodeURIComponent(String(req.header("X-File-Name") || ""));
    } catch {
      /* keep the default below */
    }
    // Keep a readable name, without paths or odd characters, ending in the real type.
    const base = name.replace(/^.*[\\/]/, "").replace(/\.[^.]*$/, "").replace(/[^\w .()-]/g, "").trim().slice(0, 80);
    const filename = `${base || `${req.params.kind}-degree`}.${type.ext}`;

    try {
      const doc = await DoctorDocument.findOneAndUpdate(
        { profile: profile._id, kind: req.params.kind },
        { $set: { filename, mimeType: type.mimeType, size: buf.length, data: buf } },
        { upsert: true, new: true, projection: { data: 0 } }
      ).lean();
      // A new certificate has to be checked again.
      if (approvalOf(profile) !== "pending") await DoctorProfile.updateOne({ _id: profile._id }, { $set: backToPending });
      res.json({ document: documentInfo(doc) });
    } catch (err) {
      console.error("Error saving degree certificate:", err);
      res.status(500).json({ msg: "Couldn't save the file. Please try again." });
    }
  }
);

// Download one of the doctor's own certificates.
router.get("/doctor/documents/:kind", checkKind, jwtMiddleware, async (req, res) => {
  const profile = await ownProfile(req, res);
  if (!profile) return;
  const doc = await DoctorDocument.findOne({ profile: profile._id, kind: req.params.kind }).lean();
  if (!doc) return res.status(404).json({ msg: "No file uploaded yet." });
  sendDocument(res, doc);
});

// No delete: both certificates are required, so a file can be replaced but not removed.

// A file over the size limit is refused before it reaches the handler.
router.use("/doctor/documents", (err, req, res, next) => {
  if (err?.type === "entity.too.large") return res.status(413).json({ msg: "The file is too large. Upload one under 5 MB." });
  next(err);
});

export default router;
