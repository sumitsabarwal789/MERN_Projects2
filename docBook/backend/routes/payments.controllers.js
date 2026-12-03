import express from "express"
import dotenv from "dotenv"
import Razorpay from "razorpay"
import crypto from "crypto"
dotenv.config()

const router = express.Router()


router.post("/order", async (req, res) => {
    try {
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_API_KEY,
            key_secret: process.env.RAZORPAY_SECRET,
        });

        // The client sends the fee in rupees; Razorpay expects paise.
        const rupees = Number(req.body.amount);
        if (!Number.isFinite(rupees) || rupees <= 0 || rupees > 100000) {
            return res.status(400).json({ error: "Invalid amount" });
        }
        const order = await razorpay.orders.create({
            amount: Math.round(rupees * 100),
            currency: "INR",
            receipt: String(req.body.receipt || `rcpt_${Date.now()}`).slice(0, 40),
        });

        if (!order) {
            return res.status(500).send("Error");
        }

        res.json(order);
    } catch (err) {
        console.log(err);
        res.status(500).send("Error");
    }
});

router.post("/order/validate", async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
        req.body;

    const sha = crypto.createHmac("sha256", process.env.RAZORPAY_SECRET);
    //order_id + "|" + razorpay_payment_id
    sha.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const digest = sha.digest("hex");
    if (digest !== razorpay_signature) {
        return res.status(400).json({ msg: "Transaction is not legit!" });
    }

    res.json({
        msg: "success",
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
    });
});






export default router