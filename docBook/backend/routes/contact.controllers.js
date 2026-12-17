import express from "express";
import z from "zod";
import { rateLimit } from "express-rate-limit";
import { ContactMessage } from "../db.js";

const router = express.Router();

// Stops one visitor filling the inbox: a handful of messages an hour is plenty for a real question.
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { msg: "You've sent several messages already. Please wait a while, or email us directly." },
});

const TOPICS = ["booking", "payment", "video", "account", "hospital", "other"];

const contactBody = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  email: z.string().trim().email("Please enter a valid email address").max(120),
  topic: z.enum(TOPICS, { errorMap: () => ({ message: "Please choose a topic from the list" }) }).default("other"),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (at least 10 characters)")
    .max(2000, "Message is too long (2000 characters at most)"),
  // Hidden field real people never fill in; bots usually do.
  website: z.string().optional(),
});

router.post("/contact", contactLimiter, async (req, res) => {
  const parsed = contactBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      msg: parsed.error.errors[0]?.message || "Validation error",
      errors: parsed.error.errors.map((e) => ({ field: e.path[0], message: e.message })),
    });
  }

  const { website, ...data } = parsed.data;
  // Pretend success to bots so they don't retry.
  if (website) return res.status(201).json({ msg: "Message received" });

  try {
    await ContactMessage.create(data);
    return res.status(201).json({ msg: "Message received" });
  } catch (err) {
    console.error("Error saving contact message:", err);
    return res.status(500).json({ msg: "We couldn't send your message. Please try again or email us." });
  }
});

export default router;
