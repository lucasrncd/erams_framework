import { Router } from "express";
import { validateRegistration } from "../middleware/validateRegistration.js";
import { registerUser, loginUser } from "../controllers/authController.js";

const router = Router();

/**
 * POST /api/auth/register
 * Public self-registration endpoint.
 * Pipeline: validateRegistration → registerUser
 */
router.post("/register", validateRegistration, registerUser);

/**
 * POST /api/auth/login
 * Dual-identifier login endpoint (Email or ID Number + Password).
 */
router.post("/login", loginUser);

export default router;
