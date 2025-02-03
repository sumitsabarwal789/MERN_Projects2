import express from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import { User } from "../db.js";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import jwtMiddleware from "../middleware.js";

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
  // Validate request body
  const validation = signUpBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Validation error",
      errors: validation.error.errors.map((err) => err.message),
    });
  }

  const { firstName, lastName, email, password } = validation.data;

  try {
    // Check if the user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        msg: "User with this email already exists",
      });
    }

    // Create the new user (password will be hashed automatically by the schema middleware)
    const newUser = await User.create({ firstName, lastName, email, password });

    // Generate JWT token
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

    // Respond with success
    res.status(201).json({
      msg: "New user created successfully",
      token,
    });
  } catch (error) {
    console.error("Error during signup:", error);
    res.status(500).json({
      msg: "Server error occurred",
      error: error.message,
    });
  }
});

// only for testing
router.get("/users", jwtMiddleware, async (req, res) => {
  try {
    // User data is already available in req.user from jwtMiddleware
    const { email, firstName, lastName } = req.user;

    // Send the user data (only email, firstName, lastName)
    res.status(200).json({ email, firstName, lastName });
  } catch (error) {
    console.error("Error fetching user:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching the user." });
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
      { expiresIn: "5h" } // Optional: Set token expiration
    );

    // Respond with token
    return res.json({ token });
  } catch (error) {
    console.error("Error while logging in:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
});

export default router;
