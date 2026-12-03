import { Hospital } from "../../models/hospital.js";
import { Pincode, sameState } from "../../models/pincode.js";

/**
 * Gives hospitals without a usable location their pincode's point, marked approximate.
 * Covers hospitals with no coordinates and those on a shared city-centre point.
 * Skips a hospital when its pincode belongs to another state (a likely typo).
 */
export async function applyPincodeLocations() {
  const pins = new Map(
    (await Pincode.find({}, { pincode: 1, location: 1, state: 1 }).lean()).map((p) => [p.pincode, p])
  );
  if (!pins.size) {
    console.log("No pincode data yet: run scripts/import-pincodes.js --api to place hospitals by pincode.");
    return;
  }

  const stats = { placed: 0, noPincodeData: 0, stateMismatch: 0, noPincode: 0 };
  let ops = [];
  const flush = async () => {
    if (ops.length) await Hospital.bulkWrite(ops, { ordered: false });
    ops = [];
  };

  const candidates = Hospital.find(
    { source: "nhp", $or: [{ location: { $exists: false } }, { locationApprox: true }] },
    { pincode: 1, state: 1 }
  )
    .lean()
    .cursor();

  for await (const h of candidates) {
    if (!h.pincode) {
      stats.noPincode++;
      continue;
    }
    const pin = pins.get(h.pincode);
    if (!pin) {
      stats.noPincodeData++;
      continue;
    }
    if (!sameState(pin.state, h.state)) {
      stats.stateMismatch++;
      continue;
    }
    ops.push({
      updateOne: {
        filter: { _id: h._id },
        update: {
          $set: { location: pin.location, locationApprox: true, locationSource: "pincode" },
        },
      },
    });
    stats.placed++;
    if (ops.length >= 2000) await flush();
  }
  await flush();

  console.log(
    `Placed ${stats.placed} hospitals at their pincode's location ` +
      `(skipped: ${stats.noPincode} without a pincode, ${stats.noPincodeData} with an unknown pincode, ` +
      `${stats.stateMismatch} whose pincode is in another state).`
  );
}
