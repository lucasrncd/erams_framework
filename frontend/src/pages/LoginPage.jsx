import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InputField from '../components/InputField';
import GoogleIcon from '../components/GoogleIcon';
import LoginSuccessModal from '../components/LoginSuccessModal';
import logo from '../assets/logo.png';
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
  const [isTestSuccessOpen, setIsTestSuccessOpen] = useState(false);
  const [loggedUserData, setLoggedUserData]   = useState(null);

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

      setLoggedUserData(data.user);
      setIsTestSuccessOpen(true);
    } catch (err) {
      console.error('Login Network Error:', err);
      setErrorMessage('Could not reach backend server at http://localhost:5000. Ensure backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetTest = () => {
    setIsTestSuccessOpen(false);
    setLoggedUserData(null);
    setIdentifier('');
    setPassword('');
    setErrorMessage('');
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
              {isLoading ? 'Verifying…' : 'Login'}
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
            <a href="#google-auth" className="lp-btn lp-btn--outline">
              <GoogleIcon size={18} />
              <span>Continue with Google</span>
            </a>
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
              onClick={() => navigate('/register')}
            >
              Register
            </button>
          </p>

        </div>
      </main>

      {/* ── Success Modal ── */}
      <LoginSuccessModal
        isOpen={isTestSuccessOpen}
        userData={loggedUserData}
        onClose={handleResetTest}
      />
    </div>
  );
}
