import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import AutoIncrementFactory from "mongoose-sequence";

dotenv.config();

mongoose
  .connect(process.env.DB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 20000,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

const AutoIncrement = AutoIncrementFactory(mongoose);

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    password: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    isVerified: { type: Boolean, default: false },
    resetPasswordToken: String,
    resetPasswordExpiresAt: Date,
    verificationToken: String,
    verificationTokenExpiresAt: Date,
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

const patientSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  fullname: { type: String, required: true },
  age: { type: Number, required: true },
  contact: { type: String, required: true },
});

patientSchema.plugin(AutoIncrement, { inc_field: "patientNo", start_seq: 1 });

// A paid appointment. Patient, hospital and doctor details are copied in at booking
// time so the record still reads correctly if those change later.
const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    patient: {
      fullname: String,
      age: Number,
      contact: String,
      patientNo: Number,
    },
    hospitalId: String,
    hospitalName: String,
    doctorId: String,
    doctorName: String,
    date: String, // YYYY-MM-DD, the day the patient picked
    time: String, // the slot label, e.g. "9AM-12PM"
    mode: { type: String, enum: ["offline", "online"], default: "offline" }, // at the hospital, or video
    fee: Number, // rupees, read from the Razorpay order
    orderId: String,
    paymentId: { type: String, required: true, unique: true },
    status: { type: String, enum: ["confirmed", "cancelled"], default: "confirmed" },
  },
  { timestamps: true }
);

// A message sent from the Contact page, kept so support can read and answer it.
const contactMessageSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    topic: { type: String, enum: ["booking", "payment", "video", "account", "hospital", "other"], default: "other" },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "answered"], default: "new" },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
const Patient = mongoose.model("Patient", patientSchema);
const Booking = mongoose.model("Booking", bookingSchema);
const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);

export { User, Patient, Booking, ContactMessage };
