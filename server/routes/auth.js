import express from "express";
import jwt from "jsonwebtoken";

const router = express.Router();

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USERNAME;
  const adminPass = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }

  if (username !== adminUser || password !== adminPass) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const payload = { username, role: "admin" };
  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: "8h" });

  res.json({ token });
});

export default router;

