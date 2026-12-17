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

// A signed-in user who has registered to give online (video) consultations.
// Online only: these doctors aren't attached to a hospital.
const doctorProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    doctorNo: { type: Number, unique: true, sparse: true }, // shown as DOC-00001; set once, never reused
    sampleId: { type: String, unique: true, sparse: true }, // the sample doctor (SD-…) this profile was claimed from
    fullName: String, // as shown to patients, without "Dr."; older profiles fall back to the account name
    phone: String, // private: never shown to patients
    experienceYears: Number,
    languages: [String],
    about: String,
    // Required by the registration form; a profile claimed from a sample doctor may start
    // without some of them, and isn't listed for patients until they're filled in.
    specialization: String,
    qualification: String,
    registrationNo: String,
    onlineFee: Number, // rupees
    timings: [String], // slot labels, e.g. "9AM-12PM"
    isActive: { type: Boolean, default: true }, // false hides the doctor from patients
    // An admin approves a doctor before patients can book them. Profiles saved before
    // approvals existed have no value, which counts as pending.
    approval: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
    reviewNote: String, // the reason given when a request is rejected; shown to the doctor
    reviewedAt: Date,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

// A doctor's degree certificate (UG or PG), kept apart from the profile so listing
// doctors never loads file bytes. One file per kind per doctor; private to the doctor.
const doctorDocumentSchema = new mongoose.Schema(
  {
    profile: { type: mongoose.Schema.Types.ObjectId, ref: "DoctorProfile", required: true },
    kind: { type: String, enum: ["ug", "pg"], required: true },
    filename: { type: String, required: true },
    mimeType: { type: String, enum: ["application/pdf", "image/jpeg"], required: true },
    size: { type: Number, required: true }, // bytes
    data: { type: Buffer, required: true },
  },
  { timestamps: true }
);
doctorDocumentSchema.index({ profile: 1, kind: 1 }, { unique: true });

// Named counters (e.g. the next doctor number). Kept apart from mongoose-sequence's own collection.
const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }, { collection: "docbook_counters" });

const User = mongoose.model("User", userSchema);
const Patient = mongoose.model("Patient", patientSchema);
const Booking = mongoose.model("Booking", bookingSchema);
const ContactMessage = mongoose.model("ContactMessage", contactMessageSchema);
const DoctorProfile = mongoose.model("DoctorProfile", doctorProfileSchema);
const DoctorDocument = mongoose.model("DoctorDocument", doctorDocumentSchema);
const Counter = mongoose.model("Counter", counterSchema);

export { User, Patient, Booking, ContactMessage, DoctorProfile, DoctorDocument, Counter };
