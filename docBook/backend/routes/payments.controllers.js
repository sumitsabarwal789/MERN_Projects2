import express from "express"
import dotenv from "dotenv"
import Razorpay from "razorpay"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import z from "zod"
import { Booking, Patient, User } from "../db.js"
dotenv.config()

const router = express.Router()

const bookingDetails = z.object({
    hospitalId: z.string().max(64).optional(),
    hospitalName: z.string().max(200).optional(),
    doctorId: z.union([z.string(), z.number()]).transform(String).optional(),
    doctorName: z.string().max(120).optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    time: z.string().max(40).optional(),
})

// Returns the decoded token, or null if it's missing or invalid.
const readToken = (token) => {
    if (!token) return null
    try {
        return jwt.verify(token, process.env.JWT_SECRET)
    } catch {
        return null
    }
}

// Records a verified payment as a booking for the signed-in user. Payments made
// without a signed-in user are still valid; they just aren't saved to an account.
async function saveBooking(req, orderId, paymentId) {
    const userId = readToken(req.header("Authorization")?.replace("Bearer ", ""))?.userId
    const user = userId && (await User.findById(userId).select("_id"))
    if (!user) return null

    const details = bookingDetails.safeParse(req.body.booking ?? {})
    if (!details.success) return null

    // The fee comes from Razorpay's copy of the order, not from the browser.
    let fee
    try {
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_API_KEY,
            key_secret: process.env.RAZORPAY_SECRET,
        })
        const order = await razorpay.orders.fetch(orderId)
        fee = order.amount / 100
    } catch (err) {
        console.error("Couldn't fetch Razorpay order for booking:", err?.error?.description || err)
    }

    const patientId = readToken(req.body.patientToken)?.patientId
    const p = patientId && (await Patient.findById(patientId).lean())
    const patient = p ? { fullname: p.fullname, age: p.age, contact: p.contact, patientNo: p.patientNo } : undefined

    // Upsert on paymentId so a retried validation can't create a duplicate.
    return Booking.findOneAndUpdate(
        { paymentId },
        { $setOnInsert: { user: user._id, ...details.data, patient, fee, orderId, paymentId } },
        { upsert: true, new: true }
    )
}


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

    let booking = null;
    try {
        booking = await saveBooking(req, razorpay_order_id, razorpay_payment_id);
    } catch (err) {
        console.error("Couldn't save booking:", err);
    }

    res.json({
        msg: "success",
        bookingId: booking?._id,
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
    });
});






export default router