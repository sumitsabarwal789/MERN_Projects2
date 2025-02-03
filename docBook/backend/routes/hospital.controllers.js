import express from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import { Patient } from "../db.js";

const router = express.Router();

const patientDetail = z.object({
  fullname: z.string().min(1, "Full name is required"),
  age: z.number().min(0, "Age must be at least 0").max(120, "Age is too high"),
  contact: z
    .string()
    .length(10, "Contact number must be exactly 10 digits")
    .regex(/^\d+$/, "Contact number must contain only digits"),
});

router.post("/patients", async (req, res) => {
  const validation = patientDetail.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      msg: "Validation error",
      errors: validation.error.errors.map((err) => err.message), // Return error messages
    });
  }

  const { fullname, age, contact } = validation.data;

  try {
    const newPatient = await Patient.create({ fullname, age, contact });

    const token = jwt.sign({ patientId: newPatient._id }, "your_jwt_secret", {
      expiresIn: "1h",
    });

    res.status(201).json({
      msg: "New patient created successfully",
      token,
    });
  } catch (error) {
    console.error("Error creating patient:", error);
    res.status(500).json({
      msg: "An error occurred while creating the patient",
      error: error.message,
    });
  }
});

export default router;
