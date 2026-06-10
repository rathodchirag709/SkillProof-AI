import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { sendResponse } from "../utils/sendResponse.js";
import { createToken } from "../utils/token.js";

export async function registerUser(req, res) {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return sendResponse(res, 400, "Name, email, password, and role are required");
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    return sendResponse(res, 409, "Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });
  const token = createToken(user);

  return sendResponse(res, 201, "User registered successfully", {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}

export async function loginUser(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return sendResponse(res, 400, "Email and password are required");
  }

  const user = await User.findOne({ email });

  if (!user) {
    return sendResponse(res, 401, "Invalid email or password");
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password);

  if (!isPasswordCorrect) {
    return sendResponse(res, 401, "Invalid email or password");
  }

  const token = createToken(user);

  return sendResponse(res, 200, "Login successful", {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
}
