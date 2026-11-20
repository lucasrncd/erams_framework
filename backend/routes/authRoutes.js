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
  refreshSession,
} from "../controllers/authController.js";

const router = Router();

router.post("/register", validateRegistration, registerUser);
router.post("/login", loginAndSendOtp);

router.post("/verify-otp", verifyOtpCode);
router.post("/resend-otp", resendOtpCode);

router.post("/refresh", validateRefresh, refreshSession);
router.get("/me/:userId", getMe);
router.get("/me", getMe);

export default router;

