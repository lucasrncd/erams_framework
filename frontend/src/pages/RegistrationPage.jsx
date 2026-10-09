import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import '../css/RegistrationPage.css';

/* ─────────────────────────────────────────────────────────────
   Validation helpers
───────────────────────────────────────────────────────────── */
const TUP_ID_REGEX   = /^TUP[A-Za-z]-\d{2}-\d{4}$/;
const GMAIL_REGEX    = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;

function validatePassword(pw) {
  return (
    pw.length >= 12 &&
    /[A-Z]/.test(pw) &&
    /[a-z]/.test(pw) &&
    /[0-9]/.test(pw) &&
    /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pw)
  );
}

/* ─────────────────────────────────────────────────────────────
   Sub-component: FormField — labeled text/email/password input
───────────────────────────────────────────────────────────── */
function FormField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = false,
  maxLength,
  pattern,
  title,
  showToggle = false,
  children, // optional content rendered below the input (e.g. password reqs)
}) {
  const [visible, setVisible] = useState(false);
  const resolvedType = showToggle ? (visible ? 'text' : 'password') : type;

  const inputClass = `
    w-full px-[1rem] py-[0.7rem] text-[0.93rem]
    border-[1.5px] border-[#d3d3d3] rounded-[8px]
    outline-none bg-white text-[#222222]
    transition-all duration-[250ms]
    focus:border-[#a12f2f] focus:shadow-[0_0_0_3px_rgba(161,47,47,0.1)]
    font-[inherit]
    ${showToggle ? 'pr-[2.5rem]' : ''}
  `.trim();

  return (
    <div className="flex flex-col mb-4 flex-1">
      <label
        htmlFor={id}
        className="font-semibold text-[0.78rem] uppercase tracking-[0.5px] mb-[0.35rem] text-[#666666]"
      >
        {label}
      </label>

      <div className="relative flex items-center w-full">
        <input
          id={id}
          name={id}
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          maxLength={maxLength}
          pattern={pattern}
          title={title}
          className={inputClass}
        />

        {showToggle && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            tabIndex={-1}
            aria-label={visible ? 'Hide password' : 'Show password'}
            className="absolute right-[1rem] flex items-center text-[#666666] hover:text-[#550000] transition-colors duration-[250ms] focus:outline-none"
          >
            {visible ? (
              /* Eye-off icon */
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            ) : (
              /* Eye icon */
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>

      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Sub-component: SelectField — labeled <select> with chevron
───────────────────────────────────────────────────────────── */
function SelectField({ id, label, value, onChange, required = false, children }) {
  return (
    <div className="flex flex-col mb-4 flex-1">
      <label
        htmlFor={id}
        className="font-semibold text-[0.78rem] uppercase tracking-[0.5px] mb-[0.35rem] text-[#666666]"
      >
        {label}
      </label>
      <select
        id={id}
        name={id}
        value={value}
        onChange={onChange}
        required={required}
        className="reg-select w-full px-[1rem] py-[0.7rem] text-[0.93rem]
          border-[1.5px] border-[#d3d3d3] rounded-[8px]
          outline-none bg-white text-[#222222]
          cursor-pointer transition-all duration-[250ms]
          focus:border-[#a12f2f] focus:shadow-[0_0_0_3px_rgba(161,47,47,0.1)]
          font-[inherit]"
      >
        {children}
      </select>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Sub-component: PasswordRequirements
───────────────────────────────────────────────────────────── */
function PasswordRequirements({ password }) {
  const checks = [
    { id: 'length',    label: 'At least 12 characters',                      ok: password.length >= 12 },
    { id: 'uppercase', label: 'At least one uppercase letter (A-Z)',          ok: /[A-Z]/.test(password) },
    { id: 'lowercase', label: 'At least one lowercase letter (a-z)',          ok: /[a-z]/.test(password) },
    { id: 'number',    label: 'At least one number (0-9)',                    ok: /[0-9]/.test(password) },
    { id: 'special',   label: 'At least one special character (!@#$%^&*...)', ok: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password) },
  ];

  return (
    <div className="mt-[0.4rem] px-[0.8rem] py-[0.6rem] bg-[#f7f3f3] rounded-[6px] border-l-[3px] border-[#d3d3d3] text-[0.75rem]">
      <strong className="text-[#222222]">Password must contain:</strong>
      <ul className="mt-[0.3rem] pl-[1.2rem] m-0 list-none">
        {checks.map(({ id, label, ok }) => (
          <li key={id} className={`req-item my-[2px]${ok ? ' valid' : ''}`}>
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Sub-component: DataPrivacyModal
───────────────────────────────────────────────────────────── */
function DataPrivacyModal({ isOpen, onClose, onConfirm }) {
  const [accepted,  setAccepted]  = useState(false);
  const [declined,  setDeclined]  = useState(false);

  const handleAccept = () => { setAccepted(true);  setDeclined(false); };
  const handleDecline= () => { setDeclined(true);  setAccepted(false); };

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
    /* Overlay */
    <div
      className="modal-overlay-anim fixed inset-0 z-[1000] flex items-center justify-center
                 bg-black/55 backdrop-blur-[4px]"
    >
      {/* Modal panel */}
      <div
        className="modal-content-anim bg-white rounded-[16px] w-[90%] max-w-[780px]
                   shadow-[0_20px_25px_-5px_rgba(0,0,0,0.15),0_10px_10px_-5px_rgba(0,0,0,0.04)]
                   overflow-hidden font-[inherit]"
      >
        {/* Header */}
        <h3 className="m-0 px-[1.8rem] py-[1.4rem]
                       bg-gradient-to-br from-[#550000] to-[#a12f2f]
                       text-white text-[1.15rem] font-[800] uppercase tracking-[0.5px]">
          DATA PRIVACY NOTICE
        </h3>

        {/* Body text */}
        <div className="mx-[1.8rem] my-[1.8rem] mb-[1.2rem] max-h-[220px] overflow-y-auto
                        text-[0.92rem] text-[#222222] leading-[1.7] text-justify
                        bg-[#f7f3f3] p-[1.2rem] rounded-[8px] border border-[#d3d3d3]">
          <b className="font-normal">
            We value and protect your personal information in compliance with the Data Privacy Act
            of 2012 (RA 10173). All data will be kept secure and confidential by the{' '}
            <span className="font-bold text-[#a12f2f]">
              Technological University of the Philippines
            </span>{' '}
            only. The information will serve as a reference for communication. Any personal
            information will not be disclosed without your consent.
          </b>
        </div>

        {/* Accept choice */}
        <div
          className="flex items-start gap-3 mx-[1.8rem] mb-4 px-[0.8rem] py-[0.6rem]
                     rounded-[6px] transition-colors duration-[250ms] hover:bg-[#f7f3f3] cursor-pointer"
          onClick={handleAccept}
        >
          <input
            type="checkbox"
            id="modalAccept"
            checked={accepted}
            onChange={handleAccept}
            className="mt-[2px] w-[18px] h-[18px] cursor-pointer accent-[#a12f2f] shrink-0"
          />
          <label htmlFor="modalAccept" className="text-[0.88rem] text-[#222222] leading-[1.5] cursor-pointer">
            <b>
              I hereby acknowledge that I have read, and{' '}
              <span className="text-red-600 font-bold">do</span> accept the Data Privacy Policy
              contained in this form.
            </b>
          </label>
        </div>

        {/* Decline choice */}
        <div
          className="flex items-start gap-3 mx-[1.8rem] mb-4 px-[0.8rem] py-[0.6rem]
                     rounded-[6px] transition-colors duration-[250ms] hover:bg-[#f7f3f3] cursor-pointer"
          onClick={handleDecline}
        >
          <input
            type="checkbox"
            id="modalDecline"
            checked={declined}
            onChange={handleDecline}
            className="mt-[2px] w-[18px] h-[18px] cursor-pointer accent-[#a12f2f] shrink-0"
          />
          <label htmlFor="modalDecline" className="text-[0.88rem] text-[#222222] leading-[1.5] cursor-pointer">
            <b>
              I hereby acknowledge that I have read, and{' '}
              <span className="text-red-600 font-bold">do not</span> accept the Data Privacy
              Policy contained in this form.
            </b>
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 px-[1.8rem] py-[1.2rem] pb-[1.8rem]
                        bg-white border-t border-[#f7f3f3] mt-[0.5rem]">
          <button
            type="button"
            onClick={handleClose}
            className="px-[1.8rem] py-[0.65rem] rounded-[8px]
                       bg-[#f7f3f3] text-[#222222] border-[1.5px] border-[#d3d3d3]
                       font-semibold text-[0.9rem] cursor-pointer
                       transition-all duration-[250ms]
                       hover:bg-[#d3d3d3] hover:border-[#bbb]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!accepted || declined}
            onClick={handleSubmit}
            className="px-[1.8rem] py-[0.65rem] rounded-[8px]
                       bg-[#a12f2f] text-white font-bold text-[0.9rem]
                       border-none cursor-pointer
                       transition-all duration-[250ms]
                       hover:not-disabled:bg-[#550000] hover:not-disabled:-translate-y-[1px]
                       disabled:bg-[rgba(161,47,47,0.45)] disabled:cursor-not-allowed disabled:transform-none"
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main component: RegistrationPage
───────────────────────────────────────────────────────────── */
export default function RegistrationPage() {
  const navigate = useNavigate();
  /* ── Form state ── */
  const [formData, setFormData] = useState({
    lastName:        '',
    firstName:       '',
    middleName:      '',
    extName:         '',
    contactNumber:   '',
    address:         '',
    idNumber:        '',
    collegeDept:     '',
    roomDept:        '',
    email:           '',
    password:        '',
    confirmPassword: '',
  });

  const [errorMessage,  setErrorMessage]  = useState('');
  const [showModal,     setShowModal]     = useState(false);

  /* ── Generic change handler ── */
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }, []);

  /* ── Client-side validation (mirrors legacy JS) ── */
  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    const { idNumber, email, password, confirmPassword } = formData;

    if (!TUP_ID_REGEX.test(idNumber)) {
      setErrorMessage('TUP ID must follow the exact format TUPM-XX-XXXX (e.g., TUPM-21-1234).');
      return;
    }
    if (!GMAIL_REGEX.test(email)) {
      setErrorMessage('Email must be a valid @gmail.com address (e.g., username@gmail.com).');
      return;
    }
    if (!validatePassword(password)) {
      setErrorMessage('Password does not meet all requirements.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match!');
      return;
    }

    // Validation passed — open data privacy modal
    setShowModal(true);
  };

  /* ── Final submission after privacy acceptance ── */
  const handleConfirmRegistration = async () => {
    setShowModal(false);
    try {
      // TODO: Replace with real API endpoint
      // await fetch('/api/register', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({ ...formData, privacy_accept: 'accept' }),
      // });
      console.log('Registration payload:', { ...formData, privacy_accept: 'accept' });
    } catch (err) {
      setErrorMessage('Registration failed. Please try again.');
    }
  };

  /* ── Helper: field props shorthand ── */
  const field = (name) => ({
    value:    formData[name],
    onChange: handleChange,
  });

  /* ────────────────────────────────────────────
     Render
  ──────────────────────────────────────────── */
  return (
    /* Page — dark maroon background */
    <div className="min-h-screen bg-[#350003] py-[2rem] px-[1rem]">

      {/* Outer card */}
      <div
        className="max-w-[1050px] mx-auto my-[40px] bg-white rounded-[16px]
                   shadow-[0_8px_32px_rgba(0,0,0,0.20)] overflow-hidden"
      >
        {/* ── Header banner ── */}
        <div
          className="bg-gradient-to-br from-[#550000] to-[#a12f2f]
                     text-white text-[1.6rem] font-[800] text-center
                     px-[2rem] py-[2rem] tracking-[0.5px]"
        >
          Account Registration Form
        </div>

        {/* ── Form content area ── */}
        <div className="px-[2.8rem] pt-[2.5rem] pb-0">

          {/* Error message */}
          {errorMessage && (
            <div className="bg-[#ffebee] border-l-[4px] border-[#c62828]
                            px-[1.2rem] py-[0.85rem] mb-[1.2rem] rounded-[6px]
                            text-[#c62828] text-[0.9rem]">
              <p className="m-0">
                <strong>⚠ Error:</strong> {errorMessage}
              </p>
            </div>
          )}

          {/* Registration form */}
          <form id="registrationForm" onSubmit={handleSubmit} noValidate>

            {/* ══ Section 1: Personal Information ══ */}
            <div className="mb-8">
              <h3 className="text-[#550000] text-[1.05rem] font-[700] uppercase tracking-[0.5px]
                             mt-0 mb-4 pb-[0.5rem] border-b-2 border-[#f7f3f3]">
                Personal Information
              </h3>

              {/* Row 1: Last Name / First Name */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <FormField id="lastName"  label="Last Name"  required {...field('lastName')} />
                <FormField id="firstName" label="First Name" required {...field('firstName')} />
              </div>

              {/* Row 2: Middle Name / Extension Name */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <FormField id="middleName" label="Middle Name"    {...field('middleName')} />
                <FormField id="extName"    label="Extension Name" {...field('extName')} />
              </div>

              {/* Row 3: Contact Number / Address */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <FormField id="contactNumber" label="Contact Number" required {...field('contactNumber')} />
                <FormField id="address"       label="Address"        required {...field('address')} />
              </div>
            </div>

            {/* ══ Section 2: Department Information ══ */}
            <div className="mb-8">
              <h3 className="text-[#550000] text-[1.05rem] font-[700] uppercase tracking-[0.5px]
                             mt-0 mb-4 pb-[0.5rem] border-b-2 border-[#f7f3f3]">
                Department Information
              </h3>

              {/* Row 1: TUP ID / Department */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <FormField
                  id="idNumber"
                  label="TUP ID Number"
                  placeholder="e.g., TUPM-21-1234"
                  pattern="^TUP[A-Za-z]-\d{2}-\d{4}$"
                  maxLength={12}
                  title="Format must be like TUPM-XX-XXXX (e.g., TUPM-21-1234)"
                  required
                  {...field('idNumber')}
                />
                <SelectField id="collegeDept" label="Department" required {...field('collegeDept')}>
                  <option value="" disabled>Select Department</option>
                  <option value="Computer Studies Department">Computer Studies Department</option>
                </SelectField>
              </div>

              {/* Row 2: Room/Office + empty balancer */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <FormField
                  id="roomDept"
                  label="Room / Office"
                  placeholder="e.g., Rm 201"
                  required
                  {...field('roomDept')}
                />
                {/* Balancer: keeps grid even */}
                <div className="flex-1" />
              </div>
            </div>

            {/* ══ Section 3: Account Details ══ */}
            <div className="mb-8">
              <h3 className="text-[#550000] text-[1.05rem] font-[700] uppercase tracking-[0.5px]
                             mt-0 mb-4 pb-[0.5rem] border-b-2 border-[#f7f3f3]">
                Account Details
              </h3>

              {/* Row 1: Email / Password */}
              <div className="flex gap-4 flex-col sm:flex-row">
                <FormField
                  id="email"
                  label="Email"
                  type="email"
                  placeholder="e.g., username@gmail.com"
                  pattern="^[a-zA-Z0-9._%+-]+@gmail\.com$"
                  title="Email must be a valid address ending with @gmail.com"
                  required
                  {...field('email')}
                />

                {/* Password with requirements hint */}
                <FormField
                  id="password"
                  label="Password"
                  placeholder="Enter a strong password"
                  showToggle
                  required
                  {...field('password')}
                >
                  <PasswordRequirements password={formData.password} />
                </FormField>
              </div>

              {/* Confirm Password (full-width) */}
              <FormField
                id="confirmPassword"
                label="Confirm Password"
                placeholder="Re-enter your password"
                showToggle
                required
                {...field('confirmPassword')}
              />
            </div>

          </form>
        </div>
        {/* end .form-content */}

        {/* ── Form actions bar ── */}
        <div className="flex justify-center gap-4 px-[2.8rem] py-[1.8rem]
                        bg-white border-t-2 border-[#f7f3f3] mt-[1.5rem]">
          {/* Back button */}
          <button
            type="button"
            id="backBtn"
            onClick={() => navigate('/login')}
            className="inline-block px-[2rem] py-[0.7rem] rounded-[8px]
                       bg-[#f7f3f3] text-[#222222] border-[1.5px] border-[#d3d3d3]
                       text-[0.95rem] font-semibold cursor-pointer
                       transition-all duration-[250ms]
                       hover:bg-[#d3d3d3] hover:border-[#bbb]"
          >
            Back
          </button>

          {/* Submit button */}
          <button
            type="submit"
            form="registrationForm"
            id="registerBtn"
            className="px-[2rem] py-[0.7rem] rounded-[8px]
                       bg-[#a12f2f] text-white border-none
                       text-[0.95rem] font-bold cursor-pointer
                       transition-all duration-[250ms]
                       hover:bg-[#550000] hover:-translate-y-[1px]
                       disabled:bg-[rgba(161,47,47,0.45)] disabled:cursor-not-allowed"
          >
            Submit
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
    </div>
  );
}
