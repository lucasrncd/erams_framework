import { Router } from "express";
import { validateRegistration } from "../middleware/validateRegistration.js";
import {
  registerUser,
  loginAndSendOtp,
  verifyOtpCode,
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
 * Verifies 6-digit OTP code against Supabase Auth.
 */
router.post("/verify-otp", verifyOtpCode);

/**
 * POST /api/auth/resend-otp
 * Dispatches a new 6-digit OTP code to the user.
 */
router.post("/resend-otp", resendOtp);

/**
 * GET /api/auth/me/:userId
 * Refreshes user profile and verification status by ID or Email.
 */
router.get("/me/:userId", getMe);
router.get("/me", getMe);

export default router;

