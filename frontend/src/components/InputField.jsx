import { useState } from 'react';

/**
 * InputField — Reusable labeled input matching the ERAMS design spec.
 * Supports an inline "Forgot Password?" link rendered beside the label.
 */
export default function InputField({
  id,
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  required = false,
  disabled = false,
  showToggle = false,
  forgotLink = null, // optional JSX node rendered to the right of the label
}) {
  const [showPassword, setShowPassword] = useState(false);

  const resolvedType = showToggle ? (showPassword ? 'text' : 'password') : type;

  return (
    <div className="w-full mb-4 text-left">
      {/* Label row — label on left, optional extra node on right */}
      <div className="flex items-center justify-between mb-1.5">
        <label
          htmlFor={id}
          className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#555555]"
        >
          {label}
        </label>
        {forgotLink && forgotLink}
      </div>

      {/* Input wrapper */}
      <div className="relative flex items-center">
        <input
          id={id}
          name={id}
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          required={required}
          disabled={disabled}
          className={`w-full rounded-sm border border-gray-300 px-3.5 py-2.5
                     text-[14px] text-gray-700 placeholder-gray-400 outline-none
                     transition duration-200
                     focus:border-[#7c0e18] focus:ring-2 focus:ring-[#7c0e1820]
                     ${disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'}`}
          style={{
            fontFamily: "var(--font-main, 'Google Sans', sans-serif)",
            paddingRight: showToggle ? '2.6rem' : undefined,
          }}
        />

        {/* Eye-toggle for password fields */}
        {showToggle && (
          <button
            type="button"
            onClick={() => setShowPassword((p) => !p)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 flex items-center text-gray-400 hover:text-[#470105] transition-colors duration-200 focus:outline-none"
          >
            {showPassword ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <path d="m6.51 6.51 10.98 10.98"/><line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="1.8"
                strokeLinecap="round" strokeLinejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
