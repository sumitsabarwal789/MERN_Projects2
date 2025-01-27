import jwt from "jsonwebtoken";
import User from "./db.js"; // Replace with your user model

const jwtMiddleware = async (req, res, next) => {
  try {
    // Extract token from Authorization header
    const token = req.header("Authorization")?.replace("Bearer ", ""); // Removing 'Bearer ' part

    if (!token) {
      return res.status(401).json({ error: "No token provided" });
    }

    // Decode the token and verify it
    const decoded = jwt.verify(token, process.env.JWT_SECRET); // Replace with your JWT secret

    // Attach the user information to the request
    req.user = await User.findById(decoded.userId); // Assuming 'userId' is stored in the JWT payload

    if (!req.user) {
      return res.status(404).json({ error: "User not found" });
    }

    next(); // Proceed to the next middleware or route handler
  } catch (error) {
    console.error("JWT verification error:", error);
    res.status(401).json({ error: "Invalid or expired token" });
  }
};

export default jwtMiddleware;
