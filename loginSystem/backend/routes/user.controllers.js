import express from "express";
import z from "zod";
import jwt from "jsonwebtoken";
import User from "../db.js";

const router = express.Router();

// Validation schema
const signUpBody = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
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
      "https://jwt.io/#debugger-io?token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.cThIIoDvwdueQB468K5xDc5633seEFoqwxjF_xSJyQQ",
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
router.get("/user", async (req, res) => {
  try {
    const users = await User.find(); // Wait for the query to resolve
    res.status(200).send(users); // Send the resolved users data
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).send({ error: "An error occurred while fetching users." });
  }
});

export default router;
