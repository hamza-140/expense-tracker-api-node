import { PrismaClient } from "../generated/prisma/index.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { getClientIp, cleanIp } from "../utils/ip.js";
const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || "secret123";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "refreshSecret123";

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields required" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(400).json({ error: "Email already exists" });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: { name, email, password: hashed },
    });

    res.status(201).json({
      message: "User registered",
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(400).json({ error: "User does not exist." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).json({ error: "Invalid credentials" });
    }

    const accessToken = jwt.sign({ id: user.id }, JWT_SECRET, {
      expiresIn: "15m",
    });

    const refreshTokenValue = jwt.sign({ id: user.id }, REFRESH_SECRET, {
      expiresIn: "7d",
    });

    const clientIp = cleanIp(getClientIp(req));

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshTokenValue,
        location: clientIp,
      },
    });

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken: refreshTokenValue,
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const refreshToken = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "Invalid request body" });
    }

    const { refreshToken: incomingToken } = req.body;

    if (!incomingToken || typeof incomingToken !== "string") {
      return res.status(400).json({ error: "Refresh token is required" });
    }

    const decoded = jwt.verify(incomingToken, REFRESH_SECRET);

    const stored = await prisma.refreshToken.findUnique({
      where: { token: incomingToken },
    });

    if (!stored || stored.revoked) {
      return res.status(403).json({
        error: "Refresh token invalid. Possible token theft.",
      });
    }

    await prisma.refreshToken.update({
      where: { token: incomingToken },
      data: { revoked: true },
    });

    const newRefreshToken = jwt.sign({ id: decoded.id }, REFRESH_SECRET, {
      expiresIn: "7d",
    });

    await prisma.refreshToken.create({
      data: {
        userId: decoded.id,
        token: newRefreshToken,
      },
    });

    const newAccessToken = jwt.sign({ id: decoded.id }, JWT_SECRET, {
      expiresIn: "15m",
    });

    return res.json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (err) {
    return res.status(401).json({
      error: "Invalid or expired refresh token",
    });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: { expenses: true },
    });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    delete user.password;
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const logoutUser = async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "Invalid request body" });
    }

    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: "Refresh token required" });
    }

    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
    });

    if (!stored) {
      return res.status(400).json({ error: "Token not found" });
    }

    if (stored.userId !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await prisma.refreshToken.update({
      where: { token: refreshToken },
      data: { revoked: true },
    });

    res.json({ message: "Logged out successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

const logoutAllDevices = async (req, res) => {
  try {
    await prisma.refreshToken.updateMany({
      where: { userId: req.user.id, revoked: false },
      data: { revoked: true },
    });

    res.json({ message: "Logged out from all devices" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

export {
  registerUser,
  loginUser,
  refreshToken,
  getProfile,
  logoutUser,
  logoutAllDevices,
};
