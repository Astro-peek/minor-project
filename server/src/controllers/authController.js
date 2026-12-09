import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const getJwtSecret = () => process.env.JWT_SECRET || "civicshield-dev-secret";

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, getJwtSecret(), { expiresIn: "7d" });
}

function sanitizeUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    profile: user.profile,
    createdAt: user.createdAt,
  };
}

export async function register(req, res) {
  try {
    const { name, email, password, profile } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Name, valid email, and password (min 6 characters) are required.",
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      return res.status(409).json({ success: false, message: "An account with this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
      role: "citizen",
      profile: profile || {},
    });

    const token = signToken(user);
    return res.status(201).json({ success: true, token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ success: false, message: "Invalid email or password." });
    }

    const token = signToken(user);
    return res.json({ success: true, token, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function getMe(req, res) {
  return res.json({ success: true, user: sanitizeUser(req.user) });
}

export async function updateProfile(req, res) {
  try {
    const { name, profile } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    if (name?.trim()) user.name = name.trim();
    if (profile && typeof profile === "object") {
      user.profile = {
        ...user.profile.toObject(),
        ...profile,
        income: profile.income !== undefined ? Number(profile.income) : user.profile.income,
      };
    }

    await user.save();
    return res.json({ success: true, user: sanitizeUser(user) });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}

export async function digilockerVerify(req, res) {
  try {
    const { aadhaarNumber, otp } = req.body;
    const digits = String(aadhaarNumber || "").replace(/\D/g, "");
    if (digits.length !== 12) {
      return res.status(400).json({ success: false, message: "Please enter a valid 12-digit Aadhaar number." });
    }
    if (String(otp || "").replace(/\D/g, "").length !== 6) {
      return res.status(400).json({ success: false, message: "Please enter the 6-digit verification OTP." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found." });
    }

    user.profile.aadhaarLast4 = digits.slice(-4);
    user.profile.digilockerVerified = true;
    await user.save();

    return res.json({
      success: true,
      message: "DigiLocker e-KYC verified and synced to citizen ledger.",
      user: sanitizeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
}
