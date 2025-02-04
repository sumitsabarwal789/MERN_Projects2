import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import AutoIncrementFactory from "mongoose-sequence";

dotenv.config();

mongoose
  .connect("mongodb+srv://sumitsabarwal5:Sumit1234@cluster0.56ipt.mongodb.net", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 20000,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

const AutoIncrement = AutoIncrementFactory(mongoose);

const userSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  isVerified: { type: Boolean, default: false },
  resetPasswordToken: String,
  resetPasswordExpiresAt: Date,
  verificationToken: String,
  verificationTokenExpiresAt: Date,
});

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

const User = mongoose.model("User", userSchema);
const Patient = mongoose.model("Patient", patientSchema);

export { User, Patient };
