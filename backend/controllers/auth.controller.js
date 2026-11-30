import User from "../models/admin.model.js";
import { comparePassword } from "../utils/hashPassword.js";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    // Validasi ketat tipe data string untuk mencegah NoSQL Operator Injection
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res
        .status(400)
        .json({ message: "Email dan kata sandi wajib diisi dengan format valid" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail.length > 254 || password.length > 128) {
      return res
        .status(400)
        .json({ message: "Email/kata sandi tidak cocok!" });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is not defined in environment variables");
      return res.status(500).json({
        success: false,
        message: "Konfigurasi autentikasi server belum lengkap",
      });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res
        .status(400)
        .json({ message: "Email/kata sandi tidak cocok!" });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return res
        .status(400)
        .json({ message: "Email/kata sandi tidak cocok!" });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
        algorithm: "HS256",
      }
    );

    return res.status(200).json({
      success: true,
      token,
      user: {
        id: user.user_id,
        name: user.name,
        email: user.email,
      },
      expiresIn: 3600,
    });
  } catch (error) {
    console.error("Authentication error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Terjadi kesalahan saat proses autentikasi",
    });
  }
};
