const express = require("express");
const z = require("zod");
const User = require("../db");
const Account = require("../routes/accounts.js"); // Assuming Account is another model for accounts
const JWT_SECRET = require("../config");
const jwt = require("jsonwebtoken");
const authMiddleware = require("../middleware.js");

const router = express.Router();

// Validation Schemas
const signUpBody = z.object({
  username: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  password: z.string().min(6), // Adding a minimum length for password
});

const signInBody = z.object({
  username: z.string().email(),
  password: z.string(),
});

const updateBody = z.object({
  password: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
});

// Route: SignUp
router.post("/SignUp", async (req, res) => {
  const validation = signUpBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Invalid input",
      error: validation.error.errors,
    });
  }

  const existingUser = await User.findOne({ username: req.body.username });
  if (existingUser) {
    return res.status(400).json({ msg: "Email already taken" });
  }

  const user = await User.create({
    username: req.body.username,
    firstName: req.body.firstName,
    lastName: req.body.lastName,
    password: req.body.password, // Ideally, hash this password
  });

  await Account.create({
    userId: user._id,
    balance: 1 + Math.random() * 10000,
  });

  const token = jwt.sign({ userId: user._id }, JWT_SECRET);

  res.json({
    msg: "User created successfully",
    token,
  });
});

// Route: SignIn
router.post("/SignIn", async (req, res) => {
  const validation = signInBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Invalid input",
      error: validation.error.errors,
    });
  }

  const user = await User.findOne({
    username: req.body.username,
    password: req.body.password, // Here, match with a hashed password
  });

  if (user) {
    const token = jwt.sign({ userId: user._id }, JWT_SECRET);
    return res.json({ token });
  }

  res.status(400).json({ msg: "Error while logging in" });
});

// Route: updateUser
router.put("/updateUser", authMiddleware, async (req, res) => {
  const validation = updateBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Error while updating user info",
      error: validation.error.errors,
    });
  }

  await User.updateOne({ _id: req.userId }, req.body);
  res.json({ message: "Updated successfully" });
});

// Route: bulk user search
router.get("/bulk", async (req, res) => {
  const filter = req.query.filter || "";

  const users = await User.find({
    $or: [
      { firstName: { $regex: filter, $options: "i" } },
      { lastName: { $regex: filter, $options: "i" } },
    ],
  });

  res.json({
    users: users.map((user) => ({
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      _id: user._id,
    })),
  });
});

module.exports = router;
