import { User } from "../models/user.model.js";
import { sendResponse } from "../utils/sendResponse.js";

export function getCurrentUser(req, res) {
  return sendResponse(res, 200, "User profile fetched", {
    user: req.user,
  });
}

export async function updateCurrentUser(req, res) {
  const { name, email, profile = {} } = req.body;

  if (!name || !email) {
    return sendResponse(res, 400, "Name and email are required");
  }

  const existingUser = await User.findOne({
    email: email.toLowerCase(),
    _id: { $ne: req.user._id },
  });

  if (existingUser) {
    return sendResponse(res, 409, "Email is already in use");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    {
      name,
      email,
      profile: {
        bio: profile.bio || "",
        github: profile.github || "",
        linkedin: profile.linkedin || "",
        leetcode: profile.leetcode || "",
        location: profile.location || "",
      },
    },
    {
      new: true,
      runValidators: true,
    }
  ).select("-password");

  return sendResponse(res, 200, "User profile updated", {
    user,
  });
}
