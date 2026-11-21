import { createRateLimiters } from './middleware/rateLimit.js';
import { logError } from './utils/securityLog.js';
import { securityHeaders } from './middleware/securityHeaders.js';
import { adminAuditMiddleware } from './middleware/adminAuditMiddleware.js';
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

export function createApp({ limiters, env = process.env } = {}) {
  const app = express();
  app.locals.limits = limiters || createRateLimiters({ env });
  const proxies = env.TRUSTED_PROXY_CIDRS?.split(',').map(value=>value.trim()).filter(Boolean);
  if (proxies?.some(value=>['true','*','0.0.0.0/0','::/0'].includes(value))) throw new Error('Explicit trusted proxy addresses are required');
  app.set('trust proxy', proxies?.length ? proxies : false);
  app.use(securityHeaders);

  // ── Middleware ──────────────────────────────────────────────────────────────
  app.use(
    cors({
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
      credentials: true,
      methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
    })
  );
  app.use('/api', app.locals.limits.api);
  app.use(express.json({ limit: '64kb', strict: true }));
  app.use('/api/admin', adminAuditMiddleware);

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


  app.use((error, _req, res, _next) => {
    if (error?.type === 'entity.too.large') return res.status(413).json({success:false,error:'Request body is too large.'});
    if (error?.type === 'entity.parse.failed') return res.status(400).json({success:false,error:'Invalid JSON body.'});
    logError('http.failed');
    return res.status(500).json({success:false,error:'The request could not be completed.'});
  });
  return app;
}
export default createApp();
