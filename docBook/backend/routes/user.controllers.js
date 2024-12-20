import express from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import User from "../db.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import sendVerificationCode from "../middleware/email.js";

dotenv.config();

const router = express.Router();

// Validation schema
const signUpBody = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  email: z.string().email("Invalid email format"),
});

const signInBody = z.object({
  password: z.string().min(6, "Password must be at least 6 characters long"),
  email: z.string().email("Invalid email format"),
});

// Signup route
router.post("/signUp", async (req, res) => {
  const validation = signUpBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Validation error",
      errors: validation.error.errors.map((err) => err.message),
    });
  }

  const { firstName, lastName, email, password } = validation.data;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res
        .status(400)
        .json({ msg: "User with this email already exists" });
    }

    const verificationToken = Math.floor(
      100000 + Math.random() * 900000
    ).toString();

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password,
      verificationToken,
      verficationTokenExpiresAt: Date.now() + 24 * 60 * 60 * 1000,
    });

    await sendVerificationCode(newUser.email, verificationToken); // Modified function

    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    res.status(201).json({ msg: "New user created successfully", token });
  } catch (error) {
    console.error("Error during signup:", error);
    res
      .status(500)
      .json({ msg: "Server error occurred", error: error.message });
  }
});

router.post("/verify", async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res
        .status(400)
        .json({ success: false, message: "Code is required" });
    }

    const user = await User.findOne({
      verificationToken: code,
      verificationTokenExpiresAt: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired verification code",
      });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verficationTokenExpiresAt = undefined;
    await user.save();

    return res
      .status(200)
      .json({ success: true, message: "Email verified successfully" });
  } catch (error) {
    console.error("Error during email verification:", error);
    return res
      .status(500)
      .json({ success: false, message: "Internal server error" });
  }
});

// only for testing
router.get("/user", async (req, res) => {
  try {
    const users = await User.find(); // Wait for the query to resolve
    res.status(200).send(users); // Send the resolved users data
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).send({ error: "An error occurred while fetching users." });
  }
});

router.post("/signIn", async (req, res) => {
  // Validate request body
  const validation = signInBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Invalid request data",
      error: validation.error.errors,
    });
  }

  try {
    const { email, password } = req.body;

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    // Compare hashed password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ msg: "Invalid email or password" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET, // Replace with a strong secret
      { expiresIn: "1h" } // Optional: Set token expiration
    );

    // Respond with token
    return res.status(200).json({ token, msg: "Signed in successfully" });
  } catch (error) {
    console.error("Error while logging in:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
});



export default router;
