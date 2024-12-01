import express from "express";
import userRouter from "../routes/user.controllers.js";

const router = express.Router();

router.use("/api", userRouter);

export default router;
