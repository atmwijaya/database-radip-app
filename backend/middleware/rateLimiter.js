import rateLimit from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Terlalu banyak percobaan login. Silakan coba lagi setelah 15 menit.",
  },
});

export const nimRevealLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Batas tampilan NIM tercapai (maksimal 10 kali per menit). Silakan tunggu sebentar.",
  },
});

export const publicApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak permintaan. Silakan coba lagi sesaat lagi.",
  },
});

export const adminApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 menit
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message: "Terlalu banyak permintaan ke server admin.",
  },
});
