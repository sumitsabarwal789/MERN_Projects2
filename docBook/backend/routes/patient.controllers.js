import express from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import { Patient } from "../db.js";
import jwtMiddleware from "../middleware2.js";


const router = express.Router();

const authenticateToken = (req, res, next) => {
    const token = req.headers.authorization?.split(" ")[1]; // Extract token from "Bearer <token>"

    if (!token) {
        return res.status(401).json({ msg: "Unauthorized: No token provided" });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            return res.status(403).json({ msg: "Invalid or expired token" });
        }
        req.user = decoded;
        next();
    });
};

// Improved validation schema
const patientDetail = z.object({
    fullname: z.string().min(1, "Full name is required"),
    age: z.number().min(0, "Age must be a positive number").max(120, "Age is too high"),
    contact: z.string().length(10, "Contact number must be exactly 10 digits").regex(/^\d+$/, "Contact number must be digits only"),
});

// Patient route to create a new patient
router.post("/patients", async (req, res) => {
    // Validate the request body using zod
    const validation = patientDetail.safeParse(req.body);

    // If validation fails, return a 400 response with errors
    if (!validation.success) {
        return res.status(400).json({
            msg: "Validation error",
            errors: validation.error.errors.map((err) => err.message),
        });
    }

    // Destructure the validated data
    const { fullname, age, contact } = validation.data;

    try {
        // Create a new patient record in the database
        const newPatient = await Patient.create({ fullname, age, contact });

        // Optionally, generate a token (this would be useful for authentication or other purposes)
        const token = jwt.sign({ patientId: newPatient._id }, process.env.JWT_SECRET, {
            expiresIn: "1h", // Token expires in 1 hour
        });

        // Send the response back to the client
        res.status(201).json({
            msg: "New patient created successfully",
            token,
            patient: newPatient,  // Send the created patient details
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
        // Patient data is available in req.patient from jwtMiddleware
        const { fullname, age, contact, patientNo } = req.patient;

        // Send the patient data (only fullname, age, and contact)
        res.status(200).json({ fullname, age, contact, patientNo });
    } catch (error) {
        console.error("Error fetching patient:", error);
        res.status(500).json({ error: "An error occurred while fetching the patient." });
    }
});



export default router;
