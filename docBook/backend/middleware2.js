import jwt from "jsonwebtoken";
import { Patient } from "./db.js";
import dotenv from "dotenv"

dotenv.config()

const jwtMiddleware = async (req, res, next) => {
    try {
        // Extract token from Authorization header
        const token = req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({ error: "No token provided" });
        }

        // Decode and verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch patient using ID stored in token
        const patient = await Patient.findById(decoded.patientId);

        if (!patient) {
            return res.status(404).json({ error: "Patient not found" });
        }

        // Attach patient details to request
        req.patient = patient;

        next();
    } catch (error) {
        console.error("JWT verification error:", error);
        res.status(401).json({ error: "Invalid or expired token" });
    }
};

export default jwtMiddleware;
