import express from "express";
import z from "zod";
import User from "../db.js";

const router = express.Router();

const contactBody = z.object({
  firstName: z.string().min(1, "first name is required"),
  lastName: z.string().min(1, "last name is required"),
  number: z.number().min(10),
  email: z.string().email(),
  company: z.string().min(1),
});

router.post("/putDetails", async (req, res) => {
  // Validate the request body
  const validation = contactBody.safeParse(req.body);
  if (!validation.success) {
    return res.status(400).json({
      msg: "Error while sending details to the server",
      errors: validation.error.errors, // Provide validation error details for debugging
    });
  }

  try {
    // Create a new contact in the database
    const detail = await User.create({
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      number: req.body.number,
      email: req.body.email,
      company: req.body.company,
    });

    // Respond if the detail was created successfully
    if (detail) {
      return res.status(200).json({
        msg: "Contact saved successfully",
      });
    } else {
      return res.status(400).json({
        msg: "Error while creating a new contact",
      });
    }
  } catch (error) {
    // Handle any errors during the database operation
    console.error("Error creating contact:", error.message);
    return res.status(500).json({
      msg: "Error while creating a new contact",
      error: error.message,
    });
  }
});

router.get("/getDetails", async (req, res) => {
  User.find()
    .then((result) => res.json(result))
    .catch((err) => res.json(err));
});

router.delete("/delete/:_id", async (req, res) => {
  const contactId = req.params._id;
  try {
    const handleRequest = await User.findByIdAndDelete(contactId);
    if (handleRequest) {
      res.status(200).json({ msg: "Contact deleted successfully" });
    } else {
      res.status(400).json({ msg: "Todo not found" });
    }
  } catch (error) {
    console.log("Error while deleting the contact", error);
    res.status(400).json({
      msg: "Error while deleting the contact",
      error: error.message,
    });
  }
});

router.get("/search", async (req, res) => {
  const contactName = req.query.firstName; // Read the first name from query parameters
  if (!contactName) {
    return res.status(400).json({ msg: "First name is required for search" });
  }
  try {
    // Perform case-insensitive search using regex
    const results = await User.find({
      firstName: { $regex: new RegExp(contactName, "i") },
    });
    if (results.length === 0) {
      return res.status(404).json({ msg: "No contacts found" });
    }
    res.status(200).json(results);
  } catch (error) {
    console.error("Error while searching for contact:", error);
    res
      .status(500)
      .json({ msg: "Internal server error", error: error.message });
  }
});

export default router;
