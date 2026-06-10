import jwt from "jsonwebtoken";

export function createToken(user) {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET || "skillproof_dev_secret",
    {
      expiresIn: "7d",
    }
  );
}
