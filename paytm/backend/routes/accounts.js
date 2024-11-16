const express = require("express");
const mongoose = require("mongoose");
const { authMiddleware } = require("../middleware");
const { User, Account } = require("../db"); // Ensure `Account` is imported if it's a separate model

const router = express.Router();

// Route to get balance
router.get("/balance", authMiddleware, async (req, res) => {
  try {
    const account = await User.findOne({ userId: req.userId });
    if (!account) {
      return res.status(404).json({ message: "Account not found" });
    }
    res.json({ balance: account.balance });
  } catch (error) {
    console.error("Error fetching balance:", error);
    res.status(500).json({ message: "Internal server error" });
  }
});

// Route to transfer funds
router.post("/transfer", authMiddleware, async (req, res) => {
  const session = await mongoose.startSession();
  try {
    session.startTransaction();
    const { amount, to } = req.body;

    // Fetch the sender's account within the transaction
    const account = await Account.findOne({ userId: req.userId }).session(
      session
    );
    if (!account || account.balance < amount) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Insufficient balance" });
    }

    // Fetch the recipient's account within the transaction
    const toAccount = await Account.findOne({ userId: to }).session(session);
    if (!toAccount) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Invalid account" });
    }

    // Perform the transfer
    await Account.updateOne(
      { userId: req.userId },
      { $inc: { balance: -amount } }
    ).session(session);
    await Account.updateOne(
      { userId: to },
      { $inc: { balance: amount } }
    ).session(session);

    // Commit the transaction
    await session.commitTransaction();
    res.json({ message: "Transfer successful" });
  } catch (error) {
    await session.abortTransaction();
    console.error("Error during transfer:", error);
    res.status(500).json({ message: "Transfer failed due to server error" });
  } finally {
    session.endSession();
  }
});

module.exports = router;
