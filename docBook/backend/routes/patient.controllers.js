import express from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import { Patient } from "../db.js";
import jwtMiddleware from "../middleware2.js";

const router = express.Router();

const patientDetail = z.object({
  fullname: z.string().min(1, "Full name is required"),
  age: z
    .number()
    .min(0, "Age must be a positive number")
    .max(120, "Age is too high"),
  contact: z
    .string()
    .length(10, "Contact number must be exactly 10 digits")
    .regex(/^\d+$/, "Contact number must be digits only"),
});

router.post("/patients", async (req, res) => {
  const validation = patientDetail.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      msg: "Validation error",
      errors: validation.error.errors.map((err) => err.message),
    });
  }

  const { fullname, age, contact } = validation.data;

  try {
    const newPatient = await Patient.create({ fullname, age, contact });

    const token = jwt.sign(
      { patientId: newPatient._id },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.status(201).json({
      msg: "New patient created successfully",
      token,
      patient: newPatient,
    });
  } catch (error) {
    console.error("Error creating patient:", error);
    res.status(500).json({
      msg: "An error occurred while creating the patient",
      error: error.message,
    });
  }
});

router.get("/patients", jwtMiddleware, async (req, res) => {
  try {
    const { fullname, age, contact, patientNo } = req.patient;

    res.status(200).json({ fullname, age, contact, patientNo });
  } catch (error) {
    console.error("Error fetching patient:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching the patient." });
  }
});

export default router;
