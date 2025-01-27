import express from "express";
import userRouter from "../routes/user.controllers.js";
import hospitalsRouter from "./hospital.controllers.js";

const router = express.Router();

router.use("/user", userRouter);

router.use("/", hospitalsRouter);

export default router;
