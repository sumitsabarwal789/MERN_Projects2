import jwt from "jsonwebtoken";
import { User } from "../db.js";

// Admins are listed by email in the ADMIN_EMAILS environment variable (comma-separated),
// kept in backend/.env so no address is written into the code.
const adminEmails = () =>
  new Set(
    String(process.env.ADMIN_EMAILS || "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  );

/** Whether the request carries a valid sign-in token for an admin account. Never throws. */
export async function isAdminRequest(req) {
  const admins = adminEmails();
  if (admins.size === 0) return false;
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "");
    const { userId } = jwt.verify(String(token || ""), process.env.JWT_SECRET);
    const user = await User.findById(userId, { email: 1 }).lean();
    return !!user && admins.has(String(user.email).toLowerCase());
  } catch {
    return false;
  }
}

/** Removes admin-only fields from doctor records unless the viewer is an admin. */
export const forViewer = (doctors, isAdmin) =>
  isAdmin ? doctors : doctors.map(({ adminId: _hidden, ...rest }) => rest);
