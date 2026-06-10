import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return sendResponse(res, 401, "Authorization token is required");
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "skillproof_dev_secret"
    );
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return sendResponse(res, 401, "User not found");
    }

    req.user = user;
    next();
  } catch (error) {
    return sendResponse(res, 401, "Invalid or expired token");
  }
}
