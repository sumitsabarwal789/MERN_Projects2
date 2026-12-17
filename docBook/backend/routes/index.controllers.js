import express from "express";
import userRouter from "../routes/user.controllers.js";
import hospitalsRouter from "./hospital.controllers.js";
import patientrouter from "./patient.controllers.js";
import paymentsRouter from "./payments.controllers.js"
import bookingsRouter from "./bookings.controllers.js";
import contactRouter from "./contact.controllers.js";
import doctorRouter from "./doctor.controllers.js";
import adminRouter from "./admin.controllers.js";

const router = express.Router();

router.use("/user", userRouter);

router.use("/", hospitalsRouter);

router.use("/", patientrouter);

router.use("/", paymentsRouter);

router.use("/", bookingsRouter);

router.use("/", contactRouter);

router.use("/", doctorRouter);
router.use("/", adminRouter);

export default router;
