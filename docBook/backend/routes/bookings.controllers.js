import express from "express";
import { Booking } from "../db.js";
import jwtMiddleware from "../middleware.js";

const router = express.Router();

// The signed-in user's bookings, newest appointment first.
router.get("/bookings", jwtMiddleware, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ date: -1, createdAt: -1 })
      .limit(200)
      .select("-user -__v")
      .lean();
    res.json({ bookings });
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ msg: "Couldn't load your bookings." });
  }
});

export default router;
