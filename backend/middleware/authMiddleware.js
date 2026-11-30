import jwt from "jsonwebtoken";
import User from "../models/admin.model.js";

export const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.header("Authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ message: "Token tidak ditemukan, otorisasi ditolak" });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: "Akses ditolak" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (!decoded || !decoded.user_id) {
      return res.status(401).json({ message: "Format token tidak valid" });
    }

    const user = await User.findOne({ user_id: decoded.user_id }).select(
      "-password"
    );
    if (!user) {
      return res.status(401).json({ message: "Pengguna tidak ditemukan" });
    }

    req.user = user;
    req.tokenPayload = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Sesi telah berakhir, silakan login kembali" });
    }
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Token tidak valid" });
    }
    return res.status(500).json({ message: "Kesalahan autentikasi server" });
  }
};
