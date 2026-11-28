import { Router } from "express";
import { validateRegistration } from "../middleware/validateRegistration.js";
import { validateRefresh } from "../middleware/validateInput.js";
import {
  registerUser,
  loginAndSendOtp,
  verifyOtpCode,
  resendOtpCode,
  resendOtp,
  getMe,
  sendSchoolEmailOtp,
  verifySchoolEmailOtp,
  refreshSession,
} from "../controllers/authController.js";

const router = Router();

router.post("/register", validateRegistration, registerUser);
router.post("/login", loginAndSendOtp);

router.post("/verify-otp", verifyOtpCode);
router.post("/resend-otp", resendOtpCode);

/**
- POST /api/auth/send-school-email-otp
- Validates and dispatches 6-digit OTP code to a TUP school email.
 */
router.post("/send-school-email-otp", sendSchoolEmailOtp);

/**
- POST /api/auth/verify-school-email-otp
- Verifies 6-digit OTP code and binds school_email to public.profiles.
 */
router.post("/verify-school-email-otp", verifySchoolEmailOtp);

router.post("/refresh", validateRefresh, refreshSession);

/**
- GET /api/auth/me/:userId
- Refreshes user profile and verification status by ID or Email.
 */
router.get("/me/:userId", getMe);
router.get("/me", getMe);

export default router;