import { supabase } from "../config/supabaseClient";

const USER_PROFILE_KEY = "user_profile";
const ERAMS_USER_KEY = "erams_user";
const SB_TOKEN_KEY = "sb_token";
const ERAMS_TOKEN_KEY = "erams_access_token";

export function getNormalizedRole(user) {
  return String(user?.user_role ?? user?.role ?? "").trim().toLowerCase();
}

export function isAdminUser(user) {
  return getNormalizedRole(user) === "admin";
}

function normalizeStoredUser(parsed) {
  if (!parsed || typeof parsed !== "object") return null;
  const base = parsed.profile && typeof parsed.profile === "object"
    ? { ...parsed, ...parsed.profile }
    : parsed.user && typeof parsed.user === "object"
      ? { ...parsed, ...parsed.user }
      : parsed;
  const normalizedRole = getNormalizedRole(base);
  if (!normalizedRole && !base.id && !base.email) return null;
  return normalizedRole ? { ...base, role: normalizedRole } : base;
}

/**
 * Reads and safely parses the user profile stored in localStorage.
 * Checks 'user_profile' first and falls back to 'erams_user'.
 * Returns null if missing or invalid.
 */
export function getStoredUser() {
  for (const key of [USER_PROFILE_KEY, ERAMS_USER_KEY]) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const normalized = normalizeStoredUser(JSON.parse(raw));
      if (normalized) return normalized;
    } catch (err) {
      console.error(`Error reading ${key} from localStorage:`, err);
    }
  }
  return null;
}

/**
 * Saves a user object to localStorage under 'user_profile'.
 */
export function setStoredUser(user) {
  if (!user) return;
  try {
    localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(user));
    localStorage.setItem(ERAMS_USER_KEY, JSON.stringify(user));
  } catch (err) {
    console.error("Error saving user to localStorage:", err);
  }
}

/**
 * Reads the auth access token stored in localStorage.
 */
export function getStoredToken() {
  return localStorage.getItem(ERAMS_TOKEN_KEY) || localStorage.getItem(SB_TOKEN_KEY);
}

/**
 * Queries public.profiles (via backend GET /api/auth/me/:userId or Supabase client)
 * to ensure first_name, last_name, email, role, and verification_status
 * ('pending', 'verified', 'rejected', 'suspended') are fresh.
 * Updates localStorage.setItem('user_profile', ...) and returns the profile object.
 */
export async function fetchLatestUserProfile() {
  try {
    const storedUser = getStoredUser();

    // Check supabase client user if available
    let authUser = null;
    try {
      const { data } = await supabase.auth.getUser();
      authUser = data?.user || null;
    } catch {
      // Supabase getUser could fail if not authenticated with sb client
    }

    const userId = storedUser?.id || authUser?.id;
    const userEmail = storedUser?.email || authUser?.email;

    if (!userId && !userEmail) {
      return storedUser || null;
    }

    let freshProfile = null;

    // 1. Try backend GET /api/auth/me/:identifier first (uses service-role admin, bypassing RLS)
    const targetIdentifier = userId || userEmail;
    try {
      let res;
      try {
        res = await fetch(`http://localhost:5000/api/auth/me/${encodeURIComponent(targetIdentifier)}`);
      } catch {
        res = await fetch(`/api/auth/me/${encodeURIComponent(targetIdentifier)}`);
      }

      if (res && res.ok) {
        const json = await res.json();
        if (json.success && (json.profile || json.user)) {
          freshProfile = json.profile || json.user;
        }
      }
    } catch (apiErr) {
      console.warn("Backend /api/auth/me call error, attempting direct Supabase query:", apiErr);
    }

    // 2. Fallback: Query Supabase public.profiles table directly
    if (!freshProfile) {
      try {
        let query = supabase.from("profiles").select("*");
        if (userId) {
          query = query.eq("id", userId);
        } else {
          query = query.eq("email", userEmail);
        }
        const { data: dbData, error: dbErr } = await query.maybeSingle();
        if (!dbErr && dbData) {
          freshProfile = dbData;
        }
      } catch (sbErr) {
        console.warn("Direct Supabase profile query error:", sbErr);
      }
    }

    if (freshProfile) {
      const resolvedRole = getNormalizedRole(freshProfile) || getNormalizedRole(storedUser) || "student";
      const mergedUser = {
        ...(storedUser || {}),
        ...(authUser || {}),
        ...freshProfile,
        id: freshProfile.id || userId,
        email: freshProfile.email || userEmail,
        first_name: freshProfile.first_name || storedUser?.first_name || "",
        last_name: freshProfile.last_name || storedUser?.last_name || "",
        role: resolvedRole,
        address: freshProfile.address ?? storedUser?.address ?? "",
        course: freshProfile.course ?? storedUser?.course ?? "",
        year: freshProfile.year ?? storedUser?.year ?? null,
        block: freshProfile.block ?? storedUser?.block ?? "",
        school_email: freshProfile.school_email ?? storedUser?.school_email ?? null,
        verification_status: freshProfile.verification_status || storedUser?.verification_status || "pending",
        rejection_reason: freshProfile.rejection_reason ?? storedUser?.rejection_reason ?? null,
      };

      setStoredUser(mergedUser);
      return mergedUser;
    }

    return storedUser;
  } catch (err) {
    console.error("Error fetching latest user profile:", err);
    return getStoredUser();
  }
}

/**
 * Removes all auth session keys from localStorage,
 * clears sessionStorage, and calls supabase.auth.signOut().
 */
export async function clearUserSession() {
  try {
    for (const key of [
      USER_PROFILE_KEY,
      SB_TOKEN_KEY,
      ERAMS_TOKEN_KEY,
      "erams_refresh_token",
      ERAMS_USER_KEY,
      "erams_session_id",
    ]) {
      localStorage.removeItem(key);
    }
    sessionStorage.clear();
    await supabase.auth.signOut();
  } catch (err) {
    console.error("Error clearing user session:", err);
  }
}
