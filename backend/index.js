// Force IPv4-first DNS — prevents "TypeError: fetch failed" on Node 18+ with IPv6 Supabase hosts
import dns from 'node:dns';
dns.setDefaultResultOrder('ipv4first');

import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import equipmentRoutes from "./routes/equipmentRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";
import adminRequestsRoutes from "./routes/adminRequestsRoutes.js";
import adminArchivedRoutes from "./routes/adminArchivedRoutes.js";
import adminCatalogRoutes from "./routes/adminCatalogRoutes.js";
import adminWaitlistRoutes from "./routes/adminWaitlistRoutes.js";
import adminDashboardRoutes from "./routes/adminDashboardRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(
  cors({
    origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// ── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/equipments", equipmentRoutes);
app.use("/api/resources", resourceRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/admin/requests", adminRequestsRoutes);
app.use("/api/admin/archived", adminArchivedRoutes);
app.use("/api/admin/catalog", adminCatalogRoutes);
app.use("/api/admin/waitlist", adminWaitlistRoutes);
app.use("/api/admin/dashboard", adminDashboardRoutes);

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    server: "Express",
  });
});

// Echo test endpoint for verifying POST requests and JSON body parsing
app.post("/api/test-echo", (req, res) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      success: false,
      error: "Empty request payload",
    });
  }

  const { message, sender } = req.body;

  res.status(200).json({
    success: true,
    received: {
      message: message || "No message provided",
      sender: sender || "Unknown",
      timestamp: new Date().toISOString(),
    },
  });
});

// ── Start server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Server running at http://localhost:${PORT}`);
});
