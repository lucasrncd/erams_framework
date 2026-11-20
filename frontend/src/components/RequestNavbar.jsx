import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.png';

export default function RequestNavbar() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Top line: e.g. "11:59 PM"
  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Bottom line: e.g. "11/18/26 THU"
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const year = String(now.getFullYear()).slice(-2);
  const weekday = now
    .toLocaleDateString('en-US', { weekday: 'short' })
    .toUpperCase();
  const formattedDateDay = `${month}/${day}/${year} ${weekday}`;

  return (
    <header className="w-full h-16 bg-[#550000] px-6 flex items-center justify-between shadow-sm">
      {/* Left: Brand / Logo */}
      <Link
        to="/user/dashboard"
        className="flex items-center gap-2.5 min-w-[120px] no-underline"
        aria-label="ERAMS Home"
        onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "instant" })}
      >
        <img
          src={logo}
          alt="ERAMS Logo"
          className="w-9 h-9 object-contain shrink-0"
        />
        <span className="text-lg font-extrabold text-white tracking-wide">
          ERAMS
        </span>
      </Link>

      {/* Center: Page Title */}
      <h1 className="text-base sm:text-lg font-bold text-white tracking-wide text-center uppercase m-0">
        Request Flow
      </h1>

      {/* Right: Centered Time, Date & Day of Week (Replaces Logout Button) */}
      <div className="min-w-[120px] flex flex-col items-center justify-center text-center text-white leading-tight select-none">
        <span className="text-xs sm:text-sm font-bold tracking-wide">
          {formattedTime}
        </span>
        <span className="text-[11px] font-medium text-white/90 tracking-wider uppercase mt-0.5">
          {formattedDateDay}
        </span>
      </div>
    </header>
  );
}
