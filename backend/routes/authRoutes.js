import { Router } from "express";
import { validateRegistration } from "../middleware/validateRegistration.js";
import {
  registerUser,
  loginAndSendOtp,
  verifyOtpCode,
  resendOtpCode,
  resendOtp,
  getMe,
} from "../controllers/authController.js";

const router = Router();

/**
 * POST /api/auth/register
 * Public self-registration endpoint.
 * Pipeline: validateRegistration → registerUser
 */
router.post("/register", validateRegistration, registerUser);

/**
 * POST /api/auth/login
 * Dual-identifier login & OTP dispatch endpoint (Email or ID Number + Password).
 */
router.post("/login", loginAndSendOtp);

/**
 * POST /api/auth/verify-otp
 * Verifies 6-digit OTP code directly against Brevo OTP store.
 */
router.post("/verify-otp", verifyOtpCode);

/**
 * POST /api/auth/resend-otp
 * Dispatches a new 6-digit OTP code directly via Brevo SMTP.
 */
router.post("/resend-otp", resendOtpCode);

/**
 * GET /api/auth/me/:userId
 * Refreshes user profile and verification status by ID or Email.
 */
router.get("/me/:userId", getMe);
router.get("/me", getMe);

export default router;

