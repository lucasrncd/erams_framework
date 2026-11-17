import { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import logo from '../assets/logo.png';
import { supabase } from '../config/supabaseClient';
import '../css/LoginPage.css';
import '../css/OTPVerification.css';

/**
 * OTPVerification Component — ERAMS Two-Step Verification
 *
 * Full-page centered layout with 100% viewport fit,
 * matching the vertical panel dimensions and maroon radial base background of LoginPage.jsx.
 * Connects directly to backend Supabase Auth OTP verification.
 */
export default function OTPVerification() {
  const navigate = useNavigate();
  const location = useLocation();

  // Target email indicator from route state or fallback for testing
  const targetEmail = location.state?.email || 'user@tup.edu.ph';
  const hasRouteEmail = Boolean(location.state?.email);

  // 6-digit OTP state
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);

  // Lighting states: 'idle' | 'verifying' | 'success' | 'error'
  const [status, setStatus] = useState('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [notificationMessage, setNotificationMessage] = useState('');
  const [shakeKey, setShakeKey] = useState(0);
  const [isResending, setIsResending] = useState(false);

  // Countdown timer state (starts at 59 seconds)
  const [countdown, setCountdown] = useState(59);

  // Auto-focus first input box on component mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // Countdown timer effect
  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdown]);

  // Primary verification action (Supabase Auth backend integration)
  const handleVerify = async (codeToVerify) => {
    const code = (typeof codeToVerify === 'string' ? codeToVerify : otp.join('')).trim();
    if (code.length !== 6 || status === 'verifying' || status === 'success') return;

    setStatus('verifying');
    setErrorMessage('');
    setNotificationMessage('');

    try {
      let response;
      try {
        response = await fetch('http://localhost:5000/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail, token: code }),
        });
      } catch {
        response = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail, token: code }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        setStatus('error');
        setShakeKey((prev) => prev + 1);
        setErrorMessage(data.error || 'Invalid or expired verification code.');
        return;
      }

      // Correct code: trigger GREEN lit state
      setStatus('success');
      setNotificationMessage('Verification successful! Identity confirmed.');

      // Store session token and user info if provided
      if (data.session?.access_token) {
        localStorage.setItem('sb_token', data.session.access_token);
      }
      if (data.user) {
        localStorage.setItem('user_profile', JSON.stringify(data.user));
      }

      // Synchronize client-side Supabase session if tokens are returned
      if (data.session?.access_token && data.session?.refresh_token) {
        try {
          await supabase.auth.setSession({
            access_token: data.session.access_token,
            refresh_token: data.session.refresh_token,
          });
        } catch (sErr) {
          console.warn('Could not sync Supabase client session:', sErr);
        }
      }

      // Brief pause for visual confirmation, then navigate to Dashboard
      setTimeout(() => {
        navigate('/user/dashboard');
      }, 1200);

    } catch (err) {
      console.error('Verification error:', err);
      setStatus('error');
      setShakeKey((prev) => prev + 1);
      setErrorMessage('Unable to reach server. Please try again.');
    }
  };

  // Handle single digit input
  const handleInputChange = (index, e) => {
    const value = e.target.value;
    const numericChar = value.replace(/\D/g, '').slice(-1);

    // If typing after an error, reset the rest of the boxes for clean re-entry
    let updatedOtp;
    if (status === 'error') {
      updatedOtp = ['', '', '', '', '', ''];
      updatedOtp[index] = numericChar;
    } else {
      updatedOtp = [...otp];
      updatedOtp[index] = numericChar;
    }
    setOtp(updatedOtp);

    // Reset status back to idle upon typing
    if (status !== 'idle') {
      setStatus('idle');
      setErrorMessage('');
    }

    // Auto-advance to next box if digit entered
    if (numericChar && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 6 digits are filled
    const fullCode = updatedOtp.join('');
    if (fullCode.length === 6 && updatedOtp.every((digit) => digit !== '')) {
      handleVerify(fullCode);
    }
  };

  // Keyboard navigation & backspace behavior
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace') {
      if (otp[index] !== '') {
        const updatedOtp = [...otp];
        updatedOtp[index] = '';
        setOtp(updatedOtp);
        if (status !== 'idle') {
          setStatus('idle');
          setErrorMessage('');
        }
      } else if (index > 0) {
        const updatedOtp = [...otp];
        updatedOtp[index - 1] = '';
        setOtp(updatedOtp);
        if (status !== 'idle') {
          setStatus('idle');
          setErrorMessage('');
        }
        inputRefs.current[index - 1]?.focus();
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Auto-paste full 6-digit code across boxes
  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text');
    const numericChars = pastedData.replace(/\D/g, '').slice(0, 6);

    if (!numericChars) return;

    const updatedOtp = ['', '', '', '', '', ''];
    for (let i = 0; i < numericChars.length; i++) {
      updatedOtp[i] = numericChars[i] || '';
    }
    setOtp(updatedOtp);

    if (status !== 'idle') {
      setStatus('idle');
      setErrorMessage('');
    }

    if (numericChars.length === 6) {
      inputRefs.current[5]?.focus();
      handleVerify(numericChars);
    } else {
      inputRefs.current[numericChars.length]?.focus();
    }
  };

  // Resend code handler
  const handleResendCode = async () => {
    if (countdown > 0 || isResending) return;

    setIsResending(true);
    setErrorMessage('');
    setNotificationMessage('');

    try {
      let response;
      try {
        response = await fetch('http://localhost:5000/api/auth/resend-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail, identifier: targetEmail }),
        });
      } catch {
        response = await fetch('/api/auth/resend-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: targetEmail, identifier: targetEmail }),
        });
      }

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.error || 'Failed to dispatch verification code.');
        setIsResending(false);
        return;
      }

      setCountdown(59);
      setOtp(['', '', '', '', '', '']);
      setStatus('idle');
      setErrorMessage('');
      setNotificationMessage('A new 6-digit verification code has been sent to your email.');
      inputRefs.current[0]?.focus();

      setTimeout(() => {
        setNotificationMessage('');
      }, 5000);
    } catch (err) {
      console.error('Resend error:', err);
      setErrorMessage('Unable to reach server to resend code. Please try again.');
    } finally {
      setIsResending(false);
    }
  };

  const isOtpComplete = otp.every((val) => val !== '');

  const getInputBoxClassName = (index) => {
    const isFilled = otp[index] !== '';
    let stateClass = '';

    if (status === 'success') {
      stateClass = 'otp-state--success border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-400/30 scale-102';
    } else if (status === 'error') {
      stateClass = 'otp-state--error border-red-500 bg-red-50 text-red-700 ring-2 ring-red-400/30';
    } else if (isFilled) {
      stateClass = 'is-filled';
    }

    return `otp-input-box transition-all duration-200 ${stateClass}`;
  };

  return (
    <div className="lp-page min-h-screen overflow-x-hidden overflow-y-auto sm:overflow-hidden flex flex-col items-center justify-between">
      {/* ═══════════════════════════════════════════
          TOP LOCKUP — TUP Logo + ERAMS on one line
      ═══════════════════════════════════════════ */}
      <header className="lp-header shrink-0">
        <img
          src={logo}
          alt="Technological University of the Philippines Logo"
          className="lp-header__logo"
        />
        <span className="lp-header__name">ERAMS</span>
      </header>

      {/* ═══════════════════════════════════════════
          CENTER — OTP Verification Card (Lengthened panel)
      ═══════════════════════════════════════════ */}
      <main className="lp-main shrink-0 flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="lp-card otp-card-anim text-center relative overflow-hidden my-auto !py-8 sm:!py-10 !px-7 sm:!px-9 max-w-[435px] w-full">
          {/* ── Header Icon / Badge ── */}
          <div
            className={`w-13 h-13 sm:w-14 sm:h-14 mx-auto rounded-full flex items-center justify-center mb-3.5 transition-all duration-300 ${
              status === 'success'
                ? 'bg-emerald-100 text-emerald-600 ring-4 ring-emerald-50'
                : status === 'error'
                ? 'bg-red-100 text-red-600 ring-4 ring-red-50'
                : status === 'verifying'
                ? 'bg-[#550000]/10 text-[#550000] animate-pulse'
                : 'bg-[#550000]/10 text-[#550000]'
            }`}
          >
            {status === 'success' ? (
              /* Success Checkmark Icon */
              <svg
                className="w-6 h-6 sm:w-7 sm:h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            ) : status === 'error' ? (
              /* Crisp Error Alert Shield Icon */
              <svg
                className="w-6 h-6 sm:w-7 sm:h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                />
                <line x1="12" y1="8" x2="12" y2="12.5" strokeLinecap="round" strokeWidth="2.5" />
                <circle cx="12" cy="16" r="1.1" fill="currentColor" stroke="none" />
              </svg>
            ) : status === 'verifying' ? (
              /* Verifying loading spinner */
              <svg
                className="w-6 h-6 sm:w-7 sm:h-7 animate-spin text-[#550000]"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              /* Security Shield & Lock Icon */
              <svg
                className="w-6 h-6 sm:w-7 sm:h-7"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                />
                <circle cx="12" cy="11" r="2" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 13v3" />
              </svg>
            )}
          </div>

          {/* ── Header Titles — dark #1c0002 matching Login text ── */}
          <h1 className="text-[1.45rem] sm:text-[1.55rem] font-bold text-[#1c0002] tracking-tight mb-1.5 leading-snug">
            Two-Step Verification
          </h1>

          <p className="text-xs sm:text-[0.82rem] text-[#666666] leading-relaxed max-w-xs mx-auto mb-3">
            We have sent a 6-digit verification code to your registered email address.
          </p>

          {/* Target Email Indicator Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#f7f3f3] border border-[#d3d3d3]/80 text-xs text-[#555555] mb-4">
            <svg
              className="w-3.5 h-3.5 text-[#550000] shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <span className="truncate">
              Code sent to: <strong className="font-semibold text-[#222222]">{targetEmail}</strong>
            </span>
          </div>

          {/* Warning for direct access without login state */}
          {!hasRouteEmail && (
            <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200/80 rounded-md px-2.5 py-1.5 mb-4 text-center">
              Testing mode active. To receive a real code, please log in via{' '}
              <Link to="/login" className="underline font-semibold text-[#550000]">
                Login Page
              </Link>.
            </div>
          )}

          {/* ── Feedback Banners ── */}
          {errorMessage && (
            <div role="alert" className="lp-error animate-fade-in !mb-4 !py-2 !px-3 text-xs">
              <span aria-hidden="true">⚠</span>
              <span>{errorMessage}</span>
            </div>
          )}

          {notificationMessage && !errorMessage && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs mb-4 font-medium animate-fade-in"
            >
              <svg
                className="w-4 h-4 text-emerald-600 shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>{notificationMessage}</span>
            </div>
          )}

          {/* ── 6-Box OTP Input System ── */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerify();
            }}
            noValidate
          >
            {/* Code numbers */}
            <div
              key={shakeKey}
              className={`flex justify-center items-center gap-2 sm:gap-2.5 mt-1 mb-6 sm:mb-7 ${
                status === 'error' ? 'animate-shake' : ''
              }`}
              onPaste={handlePaste}
            >
              {otp.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={1}
                  value={digit}
                  disabled={status === 'verifying' || status === 'success'}
                  onChange={(e) => handleInputChange(index, e)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  aria-label={`Digit ${index + 1} of verification code`}
                  className={getInputBoxClassName(index)}
                  autoFocus={index === 0}
                />
              ))}
            </div>

            {/* Space before: "Didn't receive the code? Resend code" */}
            <div className="mb-7 sm:mb-8 text-xs sm:text-[0.82rem] text-[#666666] flex items-center justify-center gap-1.5 flex-wrap">
              <span>Didn&apos;t receive the code?</span>
              {countdown > 0 ? (
                <span className="text-[#999999] cursor-not-allowed pointer-events-none select-none inline-flex items-center gap-1 font-medium">
                  Resend code in{' '}
                  <strong className="font-semibold text-[#222222]">
                    00:{countdown < 10 ? `0${countdown}` : countdown}
                  </strong>
                </span>
              ) : (
                <button
                  type="button"
                  disabled={isResending || status === 'verifying' || status === 'success'}
                  onClick={handleResendCode}
                  className="text-[#550000] font-semibold hover:underline cursor-pointer bg-transparent border-0 p-0 text-xs sm:text-[0.82rem] transition-colors focus:outline-none disabled:opacity-50"
                >
                  {isResending ? 'Sending...' : 'Resend Code'}
                </button>
              )}
            </div>

            {/* "Verify & Proceed" Button */}
            <button
              type="submit"
              disabled={!isOtpComplete || status === 'verifying' || status === 'success'}
              className="lp-btn lp-btn--primary !mt-2 disabled:opacity-60 disabled:cursor-not-allowed transition-all"
            >
              {status === 'verifying'
                ? 'Verifying...'
                : status === 'success'
                ? 'Verified!'
                : 'Verify & Proceed'}
            </button>
          </form>

          {/* ── Back / Cancel Action ── */}
          <div className="text-center mt-5">
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-xs text-[#666666] hover:text-[#222222] transition-colors inline-flex items-center gap-1.5 font-medium bg-transparent border-0 cursor-pointer p-0"
            >
              <span aria-hidden="true">←</span>
              <span>Back to Login</span>
            </button>
          </div>
        </div>
      </main>

      {/* Bottom spacer balancing layout */}
      <div className="h-4 sm:h-6 shrink-0" aria-hidden="true" />
    </div>
  );
}
