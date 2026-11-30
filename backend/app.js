import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import connectDB from "./config/db.js";
import { validateJWTConfig } from "./utils/auth.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { sanitizeInput } from "./middleware/sanitizeInput.js";
import { adminApiLimiter } from "./middleware/rateLimiter.js";
import databaseRouter from "./routes/database.routes.js";
import activityRouter from "./routes/activity.routes.js";
import authRouter from "./routes/auth.routes.js";
import publicRouter from "./routes/public.routes.js";

dotenv.config();
validateJWTConfig();

const app = express();

// Diperlukan agar express-rate-limit membaca IP klien asli di balik reverse proxy (seperti Vercel)
app.set("trust proxy", 1);

await connectDB();

// Security HTTP Headers
app.use(
  helmet({
    frameguard: { action: "deny" },
    referrerPolicy: { policy: "strict-origin-when-cross-origin" },
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'none'"],
      },
    },
  })
);

app.use((_req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), geolocation=(), microphone=()"
  );
  next();
});

// Konfigurasi Whitelist Origin CORS (otomatis menghapus garis miring '/' di akhir URL)
const normalizeOrigin = (url = "") => url.trim().replace(/\/+$/, "");

const allowedOrigins = new Set(
  [
    ...(process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",") : []),
    ...(process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : []),
    "https://database-radip.vercel.app",
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
  ]
    .map(normalizeOrigin)
    .filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      const cleanOrigin = origin ? normalizeOrigin(origin) : "";
      // Izinkan server-to-server / health check tanpa header Origin, atau origin yang masuk whitelist
      if (!cleanOrigin || allowedOrigins.has(cleanOrigin)) {
        return callback(null, true);
      }
      const corsError = new Error("Akses lintas domain ditolak oleh kebijakan CORS");
      corsError.statusCode = 403;
      return callback(corsError);
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 600,
  })
);

// Batas khusus 2MB hanya untuk import anggota, sedangkan endpoint lain dibatasi ketat 100KB
app.use("/api/db/import", express.json({ limit: "2mb" }));
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

// Sanitasi input dari operator NoSQL ($ / .) dan prototype pollution
app.use(sanitizeInput);

// Routes
app.use("/api/public", publicRouter);
app.use("/api/db", adminApiLimiter, databaseRouter);
app.use("/api/activities", adminApiLimiter, activityRouter);
app.use("/api/auth", authRouter);

// Error handler terpusat
app.use(errorHandler);

export default app;
