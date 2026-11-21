import { Router } from "express";
import { validateRegistration } from "../middleware/validateRegistration.js";
import {
  registerUser,
  loginAndSendOtp,
  verifyOtpCode,
  resendOtpCode,
  resendOtp,
  getMe,
  sendSchoolEmailOtp,
  verifySchoolEmailOtp,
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
 * POST /api/auth/send-school-email-otp
 * Validates and dispatches 6-digit OTP code to a TUP school email.
 */
router.post("/send-school-email-otp", sendSchoolEmailOtp);

/**
 * POST /api/auth/verify-school-email-otp
 * Verifies 6-digit OTP code and binds school_email to public.profiles.
 */
router.post("/verify-school-email-otp", verifySchoolEmailOtp);

/**
 * GET /api/auth/me/:userId
 * Refreshes user profile and verification status by ID or Email.
 */
router.get("/me/:userId", getMe);
router.get("/me", getMe);

export default router;

