import express from "express"
import dotenv from "dotenv"
import Razorpay from "razorpay"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import z from "zod"
import { Booking, Patient, User } from "../db.js"
import { MODES, quoteFee } from "../models/doctorsDirectory.js"
dotenv.config()

const router = express.Router()

const orderRequest = z.object({
    hospitalId: z.string().max(64),
    doctorId: z.union([z.string(), z.number()]).transform(String),
    mode: z.enum(MODES),
})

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

    // The fee, doctor and mode come from Razorpay's copy of the order (set by /order
    // below), not from the browser.
    let fee
    let trusted = {}
    try {
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_API_KEY,
            key_secret: process.env.RAZORPAY_SECRET,
        })
        const order = await razorpay.orders.fetch(orderId)
        fee = order.amount / 100
        const notes = order.notes || {}
        if (MODES.includes(notes.mode)) {
            trusted = { mode: notes.mode, hospitalId: notes.hospitalId, doctorId: notes.doctorId }
        }
    } catch (err) {
        console.error("Couldn't fetch Razorpay order for booking:", err?.error?.description || err)
    }

    const patientId = readToken(req.body.patientToken)?.patientId
    const p = patientId && (await Patient.findById(patientId).lean())
    const patient = p ? { fullname: p.fullname, age: p.age, contact: p.contact, patientNo: p.patientNo } : undefined

    // Upsert on paymentId so a retried validation can't create a duplicate.
    return Booking.findOneAndUpdate(
        { paymentId },
        { $setOnInsert: { user: user._id, ...details.data, ...trusted, patient, fee, orderId, paymentId } },
        { upsert: true, new: true }
    )
}


router.post("/order", async (req, res) => {
    try {
        const razorpay = new Razorpay({
            key_id: process.env.RAZORPAY_API_KEY,
            key_secret: process.env.RAZORPAY_SECRET,
        });

        // The client says which doctor and which kind of consultation; the price is
        // looked up here (hospital visit or video), never taken from the browser.
        const parsed = orderRequest.safeParse(req.body);
        if (!parsed.success) {
            return res.status(400).json({ error: "Choose a doctor and a consultation type." });
        }
        const { hospitalId, doctorId, mode } = parsed.data;
        const quote = await quoteFee(hospitalId, doctorId, mode);
        if (!quote) {
            return res.status(400).json({ error: "That doctor isn't available for this consultation type." });
        }
        const order = await razorpay.orders.create({
            amount: Math.round(quote.fee * 100), // Razorpay expects paise
            currency: "INR",
            receipt: `rcpt_${Date.now()}`,
            notes: { hospitalId, doctorId, mode },
        });

        if (!order) {
            return res.status(500).send("Error");
        }

        // keyId is Razorpay's public key id. Checkout must open with the key that made the
        // order, so it comes from here rather than being written into the frontend.
        res.json({ ...order, fee: quote.fee, mode, keyId: process.env.RAZORPAY_API_KEY });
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