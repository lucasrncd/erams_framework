import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import '../../css/StudentRegPage.css';
import RegistrationSuccessModal from '../../components/RegistrationSuccessModal.jsx';
import { supabase } from '../../config/supabaseClient';

/* ─────────────────────────────────────────────────────────────
   Shared sub-components
───────────────────────────────────────────────────────────── */

/** Compact labeled text / email / tel / date input */
function Field({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = false,
  maxLength,
  optional = false,
  className = '',
  min,
  max,
  error,
}) {
  return (
    <div className="flex flex-col flex-1 min-w-0">
      <label
        htmlFor={id}
        className="font-[600] text-[0.72rem] uppercase tracking-[0.5px]
                   mb-[0.28rem] text-[var(--text-muted)]"
      >
        {label}
        {required && <span className="ml-[2px] text-[var(--maroon-light)]">*</span>}
        {optional && (
          <span className="ml-1 text-[0.65rem] font-normal normal-case tracking-normal text-[var(--text-muted)] opacity-70">
            (optional)
          </span>
        )}
      </label>
      <input
        id={id}
        name={id}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        maxLength={maxLength}
        min={min}
        max={max}
        className={`px-[0.75rem] py-[0.55rem] text-[0.87rem]
                   border-[1.5px] ${error ? 'border-[#c62828]' : 'border-[var(--off-white)]'} rounded-[var(--radius-md)]
                   outline-none bg-white text-[var(--text-dark)]
                   transition-all duration-[250ms] font-[inherit]
                   focus:border-[var(--maroon-light)] focus:shadow-[0_0_0_3px_rgba(161,47,47,0.1)] ${className}`}
      />
      {error && (
        <span className="text-[0.72rem] font-semibold text-[#c62828] mt-1 flex items-center gap-1">
          <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
          {error}
        </span>
      )}
    </div>
  );
}

/** Password input with show/hide toggle */
function PasswordField({ id, label, placeholder, value, onChange, required = false }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col flex-1 min-w-0">
      <label
        htmlFor={id}
        className="font-[600] text-[0.72rem] uppercase tracking-[0.5px]
                   mb-[0.28rem] text-[var(--text-muted)]"
      >
        {label}
        {required && <span className="ml-[2px] text-[var(--maroon-light)]">*</span>}
      </label>
      <div className="relative flex items-center">
        <input
          id={id}
          name={id}
          type={show ? 'text' : 'password'}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          className="w-full px-[0.75rem] py-[0.55rem] pr-[2.4rem] text-[0.87rem]
                     border-[1.5px] border-[var(--off-white)] rounded-[var(--radius-md)]
                     outline-none bg-white text-[var(--text-dark)]
                     transition-all duration-[250ms] font-[inherit]
                     focus:border-[var(--maroon-light)] focus:shadow-[0_0_0_3px_rgba(161,47,47,0.1)]"
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          tabIndex={-1}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute right-[0.6rem] top-1/2 -translate-y-1/2
                     text-[var(--text-muted)] opacity-60 hover:opacity-100
                     transition-opacity duration-[200ms] bg-transparent border-none
                     cursor-pointer p-0 flex items-center"
        >
          {show ? (
            /* Eye-off icon */
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
              <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
              <line x1="1" y1="1" x2="23" y2="23"/>
            </svg>
          ) : (
            /* Eye icon */
            <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2"
              strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}

/** Compact labeled select */
function Select({ id, label, value, onChange, required = false, children }) {
  return (
    <div className="flex flex-col flex-1 min-w-0">
      <label
        htmlFor={id}
        className="font-[600] text-[0.72rem] uppercase tracking-[0.5px]
                   mb-[0.28rem] text-[var(--text-muted)]"
      >
        {label}
        {required && <span className="ml-[2px] text-[var(--maroon-light)]">*</span>}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        className="sreg-select px-[0.75rem] py-[0.55rem] text-[0.87rem]
                   border-[1.5px] border-[var(--off-white)] rounded-[var(--radius-md)]
                   outline-none bg-white text-[var(--text-dark)]
                   cursor-pointer transition-all duration-[250ms] font-[inherit]
                   focus:border-[var(--maroon-light)] focus:shadow-[0_0_0_3px_rgba(161,47,47,0.1)]"
      >
        {children}
      </select>
    </div>
  );
}

/** Compact section heading with maroon underline */
function SectionHead({ children }) {
  return (
    <h3
      className="text-[var(--maroon)] text-[0.82rem] font-[800] uppercase
                 tracking-[0.8px] mt-0 mb-3 pb-[0.4rem]
                 border-b-2 border-[#f0e8e8]"
    >
      {children}
    </h3>
  );
}

/* ─────────────────────────────────────────────────────────────
   DataPrivacyModal — identical flow to RegistrationPage.jsx
───────────────────────────────────────────────────────────── */
function DataPrivacyModal({ isOpen, onClose, onConfirm }) {
  const [accepted, setAccepted] = useState(false);
  const [declined, setDeclined] = useState(false);

  const handleAccept  = () => { setAccepted(true);  setDeclined(false); };
  const handleDecline = () => { setDeclined(true);  setAccepted(false); };

  const handleClose = () => {
    setAccepted(false);
    setDeclined(false);
    onClose();
  };

  const handleSubmit = () => {
    if (accepted && !declined) {
      setAccepted(false);
      setDeclined(false);
      onConfirm();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="sreg-modal-overlay fixed inset-0 z-[1000] flex items-center
                 justify-center bg-black/55 backdrop-blur-[4px]"
    >
      <div
        className="sreg-modal-content bg-white rounded-[var(--radius-lg)]
                   w-[90%] max-w-[780px]
                   shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15),0_10px_10px_-5px_rgba(0,0,0,0.04)]
                   overflow-hidden font-[inherit]"
      >
        {/* Header */}
        <h3
          className="m-0 px-[1.8rem] py-[1.4rem]
                     bg-gradient-to-br from-[var(--maroon)] to-[var(--maroon-light)]
                     text-white text-[1.1rem] font-[800] uppercase tracking-[0.5px]"
        >
          DATA PRIVACY NOTICE
        </h3>

        {/* Body */}
        <div
          className="mx-[1.8rem] my-[1.4rem] mb-[1rem] max-h-[200px] overflow-y-auto
                     text-[0.91rem] text-[var(--text-dark)] leading-[1.7] text-justify
                     bg-[var(--bg-light)] p-[1.1rem] rounded-[var(--radius-md)]
                     border border-[var(--off-white)]"
        >
          <b className="font-normal">
            We value and protect your personal information in compliance with the Data
            Privacy Act of 2012 (RA 10173). All data will be kept secure and confidential
            by the{' '}
            <span className="font-bold text-[var(--maroon-light)]">
              Technological University of the Philippines
            </span>
            {' '}only. The information will serve as a reference for communication. Any
            personal information will not be disclosed without your consent.
          </b>
        </div>

        {/* Accept */}
        <div
          className="flex items-start gap-3 mx-[1.8rem] mb-3 px-[0.8rem] py-[0.55rem]
                     rounded-[var(--radius-sm)] transition-colors duration-[250ms]
                     hover:bg-[var(--bg-light)] cursor-pointer"
          onClick={handleAccept}
        >
          <input
            type="checkbox"
            id="sModalAccept"
            checked={accepted}
            onChange={handleAccept}
            className="mt-[2px] w-[17px] h-[17px] cursor-pointer accent-[var(--maroon-light)] shrink-0"
          />
          <label htmlFor="sModalAccept" className="text-[0.87rem] text-[var(--text-dark)] leading-[1.5] cursor-pointer">
            <b>
              I hereby acknowledge that I have read, and{' '}
              <span className="text-red-600 font-bold">do</span> accept the Data Privacy
              Policy contained in this form.
            </b>
          </label>
        </div>

        {/* Decline */}
        <div
          className="flex items-start gap-3 mx-[1.8rem] mb-4 px-[0.8rem] py-[0.55rem]
                     rounded-[var(--radius-sm)] transition-colors duration-[250ms]
                     hover:bg-[var(--bg-light)] cursor-pointer"
          onClick={handleDecline}
        >
          <input
            type="checkbox"
            id="sModalDecline"
            checked={declined}
            onChange={handleDecline}
            className="mt-[2px] w-[17px] h-[17px] cursor-pointer accent-[var(--maroon-light)] shrink-0"
          />
          <label htmlFor="sModalDecline" className="text-[0.87rem] text-[var(--text-dark)] leading-[1.5] cursor-pointer">
            <b>
              I hereby acknowledge that I have read, and{' '}
              <span className="text-red-600 font-bold">do not</span> accept the Data
              Privacy Policy contained in this form.
            </b>
          </label>
        </div>

        {/* Actions */}
        <div
          className="flex justify-end gap-3 px-[1.8rem] py-[1.2rem] pb-[1.6rem]
                     bg-white border-t border-[var(--bg-light)] mt-[0.4rem]"
        >
          <button
            type="button"
            onClick={handleClose}
            className="px-[1.6rem] py-[0.6rem] rounded-[var(--radius-md)]
                       bg-[var(--bg-light)] text-[var(--text-dark)]
                       border-[1.5px] border-[var(--off-white)]
                       font-semibold text-[0.88rem] cursor-pointer
                       transition-all duration-[250ms]
                       hover:bg-[var(--off-white)] hover:border-[#bbb]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!accepted || declined}
            onClick={handleSubmit}
            className="px-[1.6rem] py-[0.6rem] rounded-[var(--radius-md)]
                       bg-[var(--maroon-light)] text-white font-bold text-[0.88rem]
                       border-none cursor-pointer
                       transition-all duration-[250ms]
                       hover:enabled:bg-[var(--maroon)] hover:enabled:-translate-y-[1px]
                       disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   IDPhotoUpload — UI-only placeholder drop-zone
───────────────────────────────────────────────────────────── */
function IDPhotoUpload({ preview, onPreview }) {
  const fileRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    onPreview(url);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleChange = (e) => handleFile(e.target.files[0]);

  return (
    <div>
      <p className="font-[600] text-[0.72rem] uppercase tracking-[0.5px]
                    mb-[0.28rem] text-[var(--text-muted)]">
        ID Photo&nbsp;
        <span className="text-[0.65rem] font-normal normal-case tracking-normal opacity-70">
          (1 image max)
        </span>
      </p>
      <div
        className={`sreg-dropzone${preview ? ' has-preview' : ''}
                    flex flex-col items-center justify-center gap-2
                    border-2 border-dashed border-[var(--off-white)]
                    rounded-[var(--radius-md)] py-5 px-4
                    bg-[var(--bg-light)] cursor-pointer text-center`}
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        role="button"
        tabIndex={0}
        aria-label="Upload ID photo"
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && fileRef.current?.click()}
      >
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleChange}
        />

        {preview ? (
          <>
            <img
              src={preview}
              alt="ID preview"
              className="w-[80px] h-[80px] object-cover rounded-[var(--radius-sm)]
                         border-2 border-[var(--maroon-light)] shadow-[var(--shadow-sm)]"
            />
            <span className="text-[0.78rem] text-[var(--maroon-light)] font-[600]">
              ✓ Image selected — click to change
            </span>
          </>
        ) : (
          <>
            {/* Camera SVG icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[var(--text-muted)] opacity-60"
              aria-hidden="true"
            >
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
            <span className="text-[0.8rem] text-[var(--text-muted)] leading-[1.5]">
              Upload your School ID — 1 image max
              <br />
              <span className="text-[0.73rem] opacity-70">
                Click or drag &amp; drop here
              </span>
            </span>
          </>
        )}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main: StudentRegPage
───────────────────────────────────────────────────────────── */
export default function StudentRegPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [authUserId, setAuthUserId] = useState(
    location.state?.auth_user_id || sessionStorage.getItem('google_auth_user_id') || null
  );

  const [formData, setFormData] = useState({
    last_name:        '',
    first_name:       '',
    middle_name:      '',
    ext_name:         '',
    id_number:        '',
    birthdate:        '',
    email:            location.state?.email || sessionStorage.getItem('google_auth_email') || '',
    password:         '',
    confirm_password: '',
    address:          '',
    department:       'Computer Studies Department',
    college:          'COS',
    year:             '',
    course:           '',
    block:            '',
  });

  const [idPhoto,       setIdPhoto]       = useState(null);
  const [errorMessage,  setErrorMessage]  = useState('');
  const [showModal,     setShowModal]     = useState(false);
  const [isSubmitting,  setIsSubmitting]  = useState(false);
  const [successData,   setSuccessData]   = useState(null);
  const errorRef = useRef(null);

  // Sync Google OAuth session if available
  useEffect(() => {
    const syncGoogleAuth = async () => {
      let email = location.state?.email || sessionStorage.getItem('google_auth_email');
      let uid = location.state?.auth_user_id || sessionStorage.getItem('google_auth_user_id');

      if (!email || !uid) {
        try {
          const { data: { user } } = await supabase.auth.getUser();
          if (user) {
            email = user.email;
            uid = user.id;
            sessionStorage.setItem('google_auth_email', user.email);
            sessionStorage.setItem('google_auth_user_id', user.id);
          }
        } catch (err) {
          console.error('Error fetching Supabase user in StudentRegPage:', err);
        }
      }

      if (uid) setAuthUserId(uid);
      if (email) {
        setFormData((prev) => ({ ...prev, email }));
      }
    };

    syncGoogleAuth();
  }, [location.state]);

  // Dynamic 18+ birthdate bounds
  const today = new Date();
  const cutoffDate = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
  const maxDateString = cutoffDate.toISOString().split('T')[0];
  const minDateString = new Date(today.getFullYear() - 100, today.getMonth(), today.getDate()).toISOString().split('T')[0];

  const calculateAge = (dobString) => {
    if (!dobString) return 0;
    const dob = new Date(dobString);
    const now = new Date();
    let age = now.getFullYear() - dob.getFullYear();
    const monthDiff = now.getMonth() - dob.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < dob.getDate())) {
      age--;
    }
    return age;
  };

  const isUnder18 = formData.birthdate ? calculateAge(formData.birthdate) < 18 : false;

  const handleIdNumberChange = (e) => {
    const uppercaseValue = e.target.value.toUpperCase();
    setFormData((prev) => ({ ...prev, id_number: uppercaseValue }));
    setErrorMessage('');
  };

  useEffect(() => {
    if (errorMessage && errorRef.current) {
      errorRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [errorMessage]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    // Prevent manual edits to email if authenticated via Google
    if (name === 'email' && authUserId) return;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrorMessage('');
  }, [authUserId]);

  /* Client-side validation → open privacy modal */
  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const {
      last_name,
      first_name,
      birthdate,
      address,
      id_number,
      email,
      password,
      confirm_password,
      department,
      college,
      year,
      course,
      block,
    } = formData;

    // Check all required inputs
    const requiredChecks = [
      { val: last_name, label: 'Last Name' },
      { val: first_name, label: 'First Name' },
      { val: birthdate, label: 'Birthdate' },
      { val: address, label: 'Address' },
      { val: id_number, label: 'ID Number' },
      { val: email, label: 'Email' },
      { val: department, label: 'Department' },
      { val: college, label: 'College' },
      { val: year, label: 'Year' },
      { val: course, label: 'Course' },
      { val: block, label: 'Block' },
    ];

    if (!authUserId) {
      requiredChecks.push({ val: password, label: 'Password' });
      requiredChecks.push({ val: confirm_password, label: 'Confirm Password' });
    }

    const missing = requiredChecks
      .filter((item) => !item.val || !item.val.trim())
      .map((item) => item.label);

    if (missing.length > 0) {
      if (missing.length === 1) {
        setErrorMessage(`${missing[0]} is required.`);
      } else if (missing.length <= 3) {
        setErrorMessage(`Please fill in required fields: ${missing.join(', ')}.`);
      } else {
        setErrorMessage('Please fill in all required fields.');
      }
      return;
    }

    if (!formData.birthdate || calculateAge(formData.birthdate) < 18) {
      alert('Registration restricted: You must be at least 18 years old to register.');
      setErrorMessage('Registration restricted: You must be at least 18 years old to register.');
      return;
    }

    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }

    // Password validation: required for standard registration, optional if Google-authenticated
    if (!authUserId) {
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirm_password) {
        setErrorMessage('Passwords do not match.');
        return;
      }
    } else if (password) {
      if (password.length < 6) {
        setErrorMessage('Password must be at least 6 characters.');
        return;
      }
      if (password !== confirm_password) {
        setErrorMessage('Passwords do not match.');
        return;
      }
    }

    setShowModal(true);
  };

  /* Final submission after privacy acceptance */
  const handleConfirmRegistration = async () => {
    setShowModal(false);
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const { confirm_password, ...payload } = formData; // strip client-only field

      // Normalize role to lowercase and attach auth_user_id if present
      const body = {
        ...payload,
        role: 'student',
        auth_user_id: authUserId || undefined,
      };
      console.log('Submitting student registration payload:', body);

      const res = await fetch('/api/auth/register', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error('Server responded with error:', data);
        throw new Error(data.error || 'Registration failed. Please try again.');
      }

      // Success — show Registration Test Passed modal with returned profileData
      setSuccessData(data.user || { ...body });
    } catch (err) {
      if (err.name === 'TypeError') {
        // fetch() itself failed — backend unreachable
        console.error('Network / fetch failure:', err);
        setErrorMessage('Network error: Could not reach the backend server. Make sure "npm run dev" is running in the /backend terminal.');
      } else {
        console.error('Registration error:', err.message);
        setErrorMessage(err.message || 'Registration failed. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const f = (name) => ({ value: formData[name], onChange: handleChange });

  return (
    <div className="sreg-page-enter min-h-screen sreg-bg py-6 px-4">

      {/* ── Outer card ── */}
      <div
        className="max-w-[860px] mx-auto bg-white rounded-[var(--radius-xl)]
                   shadow-[var(--shadow-lg)] overflow-hidden"
      >
        {/* ── Header banner ── */}
        <div
          className="bg-gradient-to-br from-[var(--maroon)] to-[var(--maroon-light)]
                     px-7 py-5 flex items-center justify-between flex-wrap gap-3"
        >
          {/* Back button */}
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="sreg-back-btn flex items-center gap-[0.4rem]
                       text-white/80 text-[0.82rem] font-[600]
                       bg-white/10 hover:bg-white/20
                       px-3 py-[0.4rem] rounded-full border border-white/20
                       transition-all duration-[250ms]"
          >
            ← Back
          </button>

          {/* Title */}
          <h1
            className="text-white text-[1.3rem] font-[900] m-0
                       uppercase tracking-[0.5px] text-center flex-1"
          >
            Student Registration
          </h1>

          {/* Role badge */}
          <span
            className="sreg-badge inline-block px-3 py-[0.35rem]
                       bg-white/15 text-white text-[0.72rem] font-[700]
                       uppercase tracking-[1px] rounded-full border border-white/25"
          >
            Student Portal
          </span>
        </div>

        {/* ── Form content ── */}
        <div className="px-7 pt-5 pb-0">

          <form id="studentRegForm" onSubmit={handleSubmit} noValidate>

            {/* ══ Section 1: Personal Information ══ */}
            <div className="mb-5">
              <SectionHead>Personal Information</SectionHead>

              {/* Row 1: Last / First */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <Field id="last_name"  label="Last Name"  placeholder="Last Name"  required {...f('last_name')} />
                <Field id="first_name" label="First Name" placeholder="First Name" required {...f('first_name')} />
              </div>

              {/* Row 2: Middle / Extension */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <Field id="middle_name" label="Middle Name"    placeholder="Middle Name" optional {...f('middle_name')} />
                <Field id="ext_name"    label="Extension Name" optional placeholder="Jr., III…" {...f('ext_name')} />
              </div>

              {/* Row 3: Birthdate / Address */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <Field
                  id="birthdate"
                  label="Birthdate"
                  type="date"
                  required
                  min={minDateString}
                  max={maxDateString}
                  error={isUnder18 ? 'Registration restricted: You must be at least 18 years old to register.' : ''}
                  {...f('birthdate')}
                />
                <Field id="address"   label="Address"   type="text" required placeholder="House No. / Street Name. /" {...f('address')} />
              </div>
            </div>

            {/* ══ Section 2: Account / ID Details ══ */}
            <div className="mb-5">
              <SectionHead>Account &amp; ID Details</SectionHead>

              {/* Row: ID / Email */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <Field
                  id="id_number"
                  label="ID Number"
                  placeholder="e.g., TUPM-21-1234"
                  maxLength={14}
                  required
                  value={formData.id_number}
                  onChange={handleIdNumberChange}
                  className="uppercase tracking-wider font-mono"
                />
                {/* Email (Locked if authenticated via Google) */}
                <div className="flex flex-col flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-[0.28rem]">
                    <label
                      htmlFor="email"
                      className="font-[600] text-[0.72rem] uppercase tracking-[0.5px] text-[var(--text-muted)]"
                    >
                      Email <span className="ml-[2px] text-[var(--maroon-light)]">*</span>
                    </label>
                    {authUserId && (
                      <span className="inline-flex items-center gap-1 text-[0.68rem] text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full font-semibold">
                        <svg className="w-3 h-3 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Verified via Google
                      </span>
                    )}
                  </div>
                  <div className="relative flex items-center">
                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="e.g., you@gmail.com"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      readOnly={Boolean(authUserId)}
                      className={`w-full px-[0.75rem] py-[0.55rem] text-[0.87rem] border-[1.5px] rounded-[var(--radius-md)] outline-none transition-all duration-[250ms] font-[inherit] ${
                        authUserId
                          ? 'bg-[#f7f3f3] text-[#666666] border-[#d3d3d3] cursor-not-allowed select-none focus:ring-0 pr-8'
                          : 'bg-white text-[var(--text-dark)] border-[var(--off-white)] focus:border-[var(--maroon-light)] focus:shadow-[0_0_0_3px_rgba(161,47,47,0.1)]'
                      }`}
                    />
                    {authUserId && (
                      <span className="absolute right-2.5 text-[#888888]" title="Locked email from Google account">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Row: Password / Confirm Password */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <PasswordField
                  id="password"
                  label={authUserId ? "Password (Optional)" : "Password"}
                  placeholder={authUserId ? "Optional for direct password login" : "Min. 6 characters"}
                  required={!authUserId}
                  {...f('password')}
                />
                <PasswordField
                  id="confirm_password"
                  label={authUserId ? "Confirm Password (Optional)" : "Confirm Password"}
                  placeholder={authUserId ? "Re-enter if setting password" : "Re-enter password"}
                  required={!authUserId}
                  {...f('confirm_password')}
                />
              </div>
            </div>

            {/* ══ Section 3: Department & Academic Information ══ */}
            <div className="mb-5">
              <SectionHead>Department &amp; Academic Info</SectionHead>

              {/* Row: Department / College */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <Select id="department" label="Department" required {...f('department')}>
                  <option value="Computer Studies Department">Computer Studies Department</option>
                </Select>
                <Select id="college" label="College" required {...f('college')}>
                  <option value="COS">COS</option>
                </Select>
              </div>

              {/* Row: Year / Course / Block */}
              <div className="flex gap-3 mb-3 flex-col sm:flex-row">
                <Select id="year" label="Year" required {...f('year')}>
                  <option value="" disabled>Select Year</option>
                  <option value="1st">1st</option>
                  <option value="2nd">2nd</option>
                  <option value="3rd">3rd</option>
                  <option value="4th">4th</option>
                </Select>
                <Select id="course" label="Course" required {...f('course')}>
                  <option value="" disabled>Select Course</option>
                  <option value="Computer Science">BS Computer Science</option>
                  <option value="Information Technology">BS Information Technology</option>
                  <option value="Information Systems">BS Information Systems</option>
                </Select>
                <Select id="block" label="Block" required {...f('block')}>
                  <option value="" disabled>Select Block</option>
                  <option value="A">A</option>
                  <option value="B">B</option>
                  <option value="C">C</option>
                  <option value="D">D</option>
                </Select>
              </div>
            </div>

            {/* ══ ID Photo Upload (optional) ══ */}
            <div className="mb-5">
              <IDPhotoUpload preview={idPhoto} onPreview={setIdPhoto} />
            </div>

            {/* Error message */}
            {errorMessage && (
              <div
                ref={errorRef}
                className="bg-[#ffebee] border-l-[4px] border-[#c62828]
                           px-[1rem] py-[0.7rem] mb-5 rounded-[var(--radius-sm)]
                           text-[#c62828] text-[0.88rem]"
              >
                <p className="m-0"><strong>⚠ Error:</strong> {errorMessage}</p>
              </div>
            )}

          </form>
        </div>
        {/* end form content */}

        {/* ── Action bar ── */}
        <div
          className="flex justify-center gap-3 px-7 py-5 mt-2
                     bg-white border-t-2 border-[var(--bg-light)]"
        >
          <button
            type="button"
            onClick={() => navigate('/register')}
            className="px-[1.8rem] py-[0.65rem] rounded-[var(--radius-md)]
                       bg-[var(--bg-light)] text-[var(--text-dark)]
                       border-[1.5px] border-[var(--off-white)]
                       text-[0.9rem] font-semibold cursor-pointer
                       transition-all duration-[250ms]
                       hover:bg-[var(--off-white)] hover:border-[#bbb]"
          >
            Back
          </button>
          <button
            type="submit"
            form="studentRegForm"
            disabled={isSubmitting}
            className="px-[1.8rem] py-[0.65rem] rounded-[var(--radius-md)]
                       bg-[var(--maroon-light)] text-white border-none
                       text-[0.9rem] font-bold cursor-pointer
                       transition-all duration-[250ms]
                       hover:enabled:bg-[var(--maroon)] hover:enabled:-translate-y-[1px]
                       disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="animate-spin" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
                Submitting…
              </>
            ) : 'Submit Registration'}
          </button>
        </div>
      </div>
      {/* end outer card */}

      {/* ── Data Privacy Modal ── */}
      <DataPrivacyModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={handleConfirmRegistration}
      />

      {/* ── Registration Success Modal ── */}
      <RegistrationSuccessModal
        isOpen={Boolean(successData)}
        data={successData}
        onGoToLogin={() => navigate('/login?registered=1')}
      />
    </div>
  );
}
