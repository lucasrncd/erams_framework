import { supabaseAdmin } from "../config/supabase.js";

/**
 * Middleware: requireVerifiedBorrower
 *
 * Verifies that the authenticated borrower has an approved/verified
 * identification status (`verification_status === 'verified'`) before
 * granting equipment or resource borrow privileges.
 */
export const requireVerifiedBorrower = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.body?.user_id || req.headers["x-user-id"];

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: "Authentication required. Missing user identity context.",
      });
    }

    const { data: profile, error } = await supabaseAdmin
      .from("profiles")
      .select("verification_status")
      .eq("id", userId)
      .maybeSingle();

    if (error) {
      console.error("requireVerifiedBorrower DB Error:", error);
      return res.status(500).json({
        success: false,
        error: "Database error validating verification status.",
      });
    }

    if (!profile || profile.verification_status !== "verified") {
      return res.status(403).json({
        success: false,
        error: "Active borrowing privileges require verified ID status.",
      });
    }

    req.borrowerProfile = profile;
    next();
  } catch (err) {
    console.error("requireVerifiedBorrower Exception:", err);
    return res.status(500).json({
      success: false,
      error: "Internal server error during borrower privilege check.",
    });
  }
};

