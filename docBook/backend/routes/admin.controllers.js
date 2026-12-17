import express from "express";
import mongoose from "mongoose";
import z from "zod";
import { DoctorDocument, DoctorProfile } from "../db.js";
import jwtMiddleware from "../middleware.js";
import { isAdminUser, requireAdmin } from "../lib/admin.js";
import { sendDocument } from "../lib/sendDocument.js";
import { DOCTOR_SLOTS, approvalOf, ensureDoctorNo, formatDoctorId, missingFields } from "../models/onlineDoctors.js";

const router = express.Router();
const STATUSES = ["pending", "approved", "rejected"];

// Lets the site show the admin panel link. Anyone signed in may ask.
router.get("/admin/me", jwtMiddleware, (req, res) => res.json({ isAdmin: isAdminUser(req.user) }));

router.use("/admin", jwtMiddleware, requireAdmin);

// Each certificate's name, size and upload time (never the file itself), or null if missing.
async function filesOf(profileId) {
  const docs = await DoctorDocument.find({ profile: profileId }, { data: 0 }).lean();
  const info = (kind) => {
    const d = docs.find((x) => x.kind === kind);
    return d ? { filename: d.filename, size: d.size, mimeType: d.mimeType, uploadedAt: d.updatedAt } : null;
  };
  return { ug: info("ug"), pg: info("pg") };
}

const accountName = (u) => [u?.firstName, u?.lastName].filter(Boolean).join(" ");

// What an admin needs to judge a request. Includes the private mobile number.
const forReview = (p, degrees) => ({
  id: String(p._id),
  doctorId: formatDoctorId(p.doctorNo),
  sampleId: p.sampleId || null,
  name: `Dr. ${p.fullName || accountName(p.user)}`,
  account: { name: accountName(p.user), email: p.user?.email || "" },
  phone: p.phone || "",
  experienceYears: p.experienceYears ?? null,
  languages: p.languages ?? [],
  about: p.about || "",
  specialization: p.specialization || "",
  qualification: p.qualification || "",
  registrationNo: p.registrationNo || "",
  onlineFee: p.onlineFee ?? null,
  timings: DOCTOR_SLOTS.filter((s) => (p.timings ?? []).includes(s)),
  isActive: p.isActive !== false,
  approval: approvalOf(p),
  reviewNote: p.reviewNote || "",
  reviewedAt: p.reviewedAt || null,
  updatedAt: p.updatedAt,
  missing: missingFields(p),
  degrees,
  // Approving needs every required detail and both certificates.
  isReady: missingFields(p).length === 0 && !!degrees.ug && !!degrees.pg,
});

const loadProfile = async (id) =>
  mongoose.isValidObjectId(id) ? DoctorProfile.findById(id).populate("user", "firstName lastName email").lean() : null;

// Doctor requests by status, newest change first, with how many are in each status.
router.get("/admin/doctors", async (req, res) => {
  const status = STATUSES.includes(req.query.status) ? req.query.status : "pending";
  const all = await DoctorProfile.find({}).populate("user", "firstName lastName email").sort({ updatedAt: -1 }).lean();
  const counts = Object.fromEntries(STATUSES.map((s) => [s, all.filter((p) => approvalOf(p) === s).length]));
  const chosen = all.filter((p) => approvalOf(p) === status);
  const doctors = await Promise.all(chosen.map(async (p) => forReview({ ...p, ...(await ensureDoctorNo(p)), user: p.user }, await filesOf(p._id))));
  res.json({ status, counts, doctors });
});

router.get("/admin/doctors/:id", async (req, res) => {
  const p = await loadProfile(req.params.id);
  if (!p) return res.status(404).json({ msg: "There's no doctor with that ID." });
  res.json({ doctor: forReview(p, await filesOf(p._id)) });
});

// View a doctor's certificate.
router.get("/admin/doctors/:id/documents/:kind", async (req, res) => {
  if (!["ug", "pg"].includes(req.params.kind) || !mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ msg: "No such file." });
  }
  const doc = await DoctorDocument.findOne({ profile: req.params.id, kind: req.params.kind }).lean();
  if (!doc) return res.status(404).json({ msg: "This doctor hasn't uploaded that certificate." });
  sendDocument(res, doc);
});

const reviewBody = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approve") }),
  z.object({
    decision: z.literal("reject"),
    note: z.string().trim().min(5, "Tell the doctor why, so they can fix it").max(500, "Keep the reason under 500 characters"),
  }),
]);

// Approve or reject a request. Approving lists the doctor for patients straight away.
router.post("/admin/doctors/:id/review", async (req, res) => {
  const parsed = reviewBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ msg: parsed.error.errors[0]?.message || "Choose approve or reject." });
  }
  const p = await loadProfile(req.params.id);
  if (!p) return res.status(404).json({ msg: "There's no doctor with that ID." });
  const current = forReview(p, await filesOf(p._id));
  if (parsed.data.decision === "approve" && !current.isReady) {
    return res.status(409).json({ msg: "This doctor's profile isn't complete yet: it needs every required detail and both certificates." });
  }
  const approved = parsed.data.decision === "approve";
  const updated = await DoctorProfile.findByIdAndUpdate(
    p._id,
    {
      $set: {
        approval: approved ? "approved" : "rejected",
        reviewNote: approved ? "" : parsed.data.note,
        reviewedAt: new Date(),
        reviewedBy: req.user._id,
      },
    },
    { new: true }
  )
    .populate("user", "firstName lastName email")
    .lean();
  res.json({ doctor: forReview(updated, current.degrees) });
});

export default router;
