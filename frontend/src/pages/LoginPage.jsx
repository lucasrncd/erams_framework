import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InputField from '../components/InputField';
import GoogleIcon from '../components/GoogleIcon';
import logo from '../assets/logo.png';
import { supabase } from '../config/supabaseClient';
import '../css/LoginPage.css';

/**
 * LoginPage — ERAMS
 * Full-page centered layout. TUP Logo + ERAMS header at top,
 * login form card centered, floating decorative shapes in background.
 */
export default function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier]           = useState('');
  const [password, setPassword]               = useState('');
  const [isLockedOut]                         = useState(false);
  const [lockoutSecs]                         = useState(0);
  const [errorMessage, setErrorMessage]       = useState('');
  const [isLoading, setIsLoading]             = useState(false);

  // Detect Google OAuth return ONLY if user initiated Google Sign-In
  useEffect(() => {
    const handleGoogleCallback = async () => {
      // 1. Check if user actually initiated Google Sign-In from this browser
      const isGoogleAuthInProgress = sessionStorage.getItem('google_auth_in_progress') === 'true';

      // If NOT initiated by the user clicking the button, do NOTHING (stay on login screen)
      if (!isGoogleAuthInProgress) {
        return;
      }

      // 2. Clear the flag immediately to prevent re-triggering on refresh
      sessionStorage.removeItem('google_auth_in_progress');

      // 3. Inspect the session returned by Supabase
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError || !session?.user) {
        return;
      }

      const userEmail = session.user.email;
      const userId = session.user.id;

      try {
        setIsLoading(true);

        // Check if user exists in public.profiles
        const { data: profile, error: profileErr } = await supabase
          .from('profiles')
          .select('id, email, role')
          .eq('id', userId)
          .maybeSingle();

        if (profileErr) {
          console.error('Profile check error:', profileErr);
          setIsLoading(false);
          return;
        }

        if (profile && profile.id) {
          // CASE A: User is registered -> Dispatch OTP directly via Brevo and route to /verify-otp
          let otpResponse;
          try {
            otpResponse = await fetch('http://localhost:5000/api/auth/resend-otp', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: userEmail }),
            });
          } catch {
            otpResponse = await fetch('/api/auth/resend-otp', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ email: userEmail }),
            });
          }

          const otpData = await otpResponse.json();
          if (!otpResponse.ok) {
            setErrorMessage(otpData.error || 'Failed to dispatch verification code.');
            setIsLoading(false);
            return;
          }

          navigate('/verify-otp', {
            replace: true,
            state: { email: userEmail, role: profile.role },
          });
        } else {
          // CASE B: User is NOT registered -> Redirect to /register with modal
          sessionStorage.setItem('google_reg_email', userEmail);
          sessionStorage.setItem('google_reg_uid', userId);

          navigate('/register', {
            replace: true,
            state: {
              email: userEmail,
              auth_user_id: userId,
              showNotRegisteredModal: true,
            },
          });
        }
      } catch (err) {
        console.error('OAuth profile check exception:', err);
      } finally {
        setIsLoading(false);
      }
    };

    handleGoogleCallback();
  }, [navigate]);

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    // Mark that the user explicitly initiated Google OAuth
    sessionStorage.setItem('google_auth_in_progress', 'true');

    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/login`,
        queryParams: {
          prompt: 'select_account',
        },
      },
    });

    if (error) {
      sessionStorage.removeItem('google_auth_in_progress');
      setErrorMessage('Google Sign-In failed: ' + error.message);
    }
  };

  const handleGoogleRegister = async (e) => {
    if (e) e.preventDefault();
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/register`,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error) {
        setErrorMessage('Google Sign-In failed: ' + error.message);
      }
    } catch (err) {
      console.error('Google OAuth error:', err);
      setErrorMessage('Unable to initiate Google Sign-In.');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!identifier.trim() || !password) {
      setErrorMessage('Please provide both your Email/ID Number and password.');
      return;
    }

    setIsLoading(true);

    try {
      let response;
      try {
        response = await fetch('http://localhost:5000/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password: password,
          }),
        });
      } catch (directErr) {
        response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            identifier: identifier.trim(),
            password: password,
          }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'Authentication failed. Please check your credentials.');
        setIsLoading(false);
        return;
      }

      // Navigate to OTP verification with the resolved email and role in router state
      navigate('/verify-otp', {
        state: {
          email: data.email,
          role: data.role,
        },
      });
    } catch (err) {
      console.error('Login Network Error:', err);
      setErrorMessage('Could not reach backend server at http://localhost:5000. Ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    alert('Please contact the administrator.\nEmail: adminerams@tup.edu.ph');
  };

  return (
    <div className="lp-page">

      {/* ── Floating Decorative Background Shapes ── */}
      <div className="lp-blob lp-blob--1" aria-hidden="true" />
      <div className="lp-blob lp-blob--2" aria-hidden="true" />
      <div className="lp-blob lp-blob--3" aria-hidden="true" />
      <div className="lp-blob lp-blob--4" aria-hidden="true" />

      {/* ═══════════════════════════════════════════
          TOP LOCKUP — TUP Logo + ERAMS on one line
      ═══════════════════════════════════════════ */}
      <header className="lp-header">
        <img
          src={logo}
          alt="Technological University of the Philippines Logo"
          className="lp-header__logo"
        />
        <span className="lp-header__name">ERAMS</span>
      </header>

      {/* ═══════════════════════════════════════════
          CENTER — Login Form Card
      ═══════════════════════════════════════════ */}
      <main className="lp-main">
        <div className="lp-card">

          {/* Card heading */}
          <h1 className="lp-card__title">Login to your account</h1>
          

          {/* Lockout banner */}
          {isLockedOut && lockoutSecs > 0 && (
            <div className="lp-lockout">
              Too many failed attempts. Try again in {lockoutSecs}s.
            </div>
          )}

          {/* Error alert */}
          {errorMessage && (
            <div role="alert" className="lp-error">
              <span aria-hidden="true">⚠</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {/* ── Form ── */}
          <form onSubmit={handleLoginSubmit} noValidate className="lp-form">

            <InputField
              id="identifier"
              label="Email or ID Number"
              type="text"
              placeholder="Enter your Email or ID Number"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              required
              disabled={isLockedOut || isLoading}
            />

            <InputField
              id="password"
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMessage) setErrorMessage('');
              }}
              required
              disabled={isLockedOut || isLoading}
              showToggle
              forgotLink={
                <a
                  href="#forgot"
                  onClick={handleForgotPassword}
                  className="lp-forgot"
                >
                  Forgot Password?
                </a>
              }
            />

            <button
              type="submit"
              disabled={isLockedOut || isLoading}
              className="lp-btn lp-btn--primary"
            >
              {isLoading ? 'Verifying...' : 'Login'}
            </button>
          </form>

          {/* ── OR Divider ── */}
          <div className="lp-or">
            <span className="lp-or__line" />
            <span className="lp-or__text">OR</span>
            <span className="lp-or__line" />
          </div>

          {/* ── Alternate Login Buttons ── */}
          <div className="lp-alts">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="lp-btn lp-btn--outline"
            >
              <GoogleIcon size={18} />
              <span>Continue with Google</span>
            </button>
            <a href="#qr-login" className="lp-btn lp-btn--outline">
              <span>Login using QR</span>
            </a>
          </div>

          {/* ── Register ── */}
          <p className="lp-register">
            Don&apos;t have an account?{' '}
            <button
              type="button"
              className="lp-register__link"
              onClick={handleGoogleRegister}
            >
              Register
            </button>
          </p>

        </div>
      </main>
    </div>
  );
}
