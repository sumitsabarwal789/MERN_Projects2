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
      return res.status(400).json({
        msg: "User with this email already exists",
      });
    }

    const newUser = await User.create({ firstName, lastName, email, password });

    const token = jwt.sign(
      { userId: newUser._id, email: newUser.email },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
    );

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

router.get("/users", jwtMiddleware, async (req, res) => {
  try {
    const { email, firstName, lastName } = req.user;

    res.status(200).json({ email, firstName, lastName });
  } catch (error) {
    console.error("Error fetching user:", error);
    res
      .status(500)
      .json({ error: "An error occurred while fetching the user." });
  }
});

router.post("/signIn", async (req, res) => {
  const validation = signInBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Invalid request data",
      error: validation.error.errors,
    });
  }

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ msg: "Invalid email or password" });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "5h",
    });

    return res.json({ token });
  } catch (error) {
    console.error("Error while logging in:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
});

router.post("/update", jwtMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    let { oldPassword, password, ...updateFields } = req.body;

    // Prevent email updates
    if (updateFields.email) {
      return res.status(400).json({ msg: "Email cannot be updated" });
    }

    // Ensure at least one valid field is provided
    if (!Object.keys(updateFields).length && !password) {
      return res
        .status(400)
        .json({ msg: "At least one field is required to update" });
    }

    // Fetch the current user
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ msg: "User not found" });
    }

    // If updating password, verify old password first
    if (password) {
      if (!oldPassword) {
        return res
          .status(400)
          .json({ msg: "Old password is required to set a new password" });
      }

      const isMatch = await bcrypt.compare(oldPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ msg: "Incorrect old password" });
      }

      // Hash new password before updating
      const salt = await bcrypt.genSalt(10);
      updateFields.password = await bcrypt.hash(password, salt);
    }

    // Update only provided fields
    const updatedUser = await User.findByIdAndUpdate(userId, updateFields, {
      new: true,
    });

    return res.json({ msg: "User updated successfully", user: updatedUser });
  } catch (error) {
    console.error("Error while updating user:", error);
    return res.status(500).json({ msg: "Internal server error" });
  }
});

export default router;
