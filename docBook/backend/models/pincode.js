import mongoose from "mongoose";

/** One representative point per Indian pincode, built from India Post office locations. */
const pincodeSchema = new mongoose.Schema(
  {
    pincode: { type: String, required: true, unique: true },
    location: {
      type: { type: String, enum: ["Point"], default: "Point" },
      coordinates: { type: [Number], required: true }, // [longitude, latitude]
    },
    state: String,
    district: String,
    offices: Number, // post offices with valid coordinates behind this point
  },
  { timestamps: true }
);

export const Pincode = mongoose.model("Pincode", pincodeSchema);

/** "ANDAMAN & NICOBAR ISLANDS" and "Andaman and Nicobar Islands" compare equal. */
const stateKey = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z]/g, "")
    .replace(/^the/, "");

/**
 * Same state, allowing for merged UTs: "The Dadra and Nagar Haveli and Daman and Diu"
 * contains both "Dadra and Nagar Haveli" and "Daman and Diu".
 */
export const sameState = (a, b) => {
  const x = stateKey(a);
  const y = stateKey(b);
  return !!x && !!y && (x === y || x.includes(y) || y.includes(x));
};
