import logo from '../assets/logo.png';

/**
 * TupLogo — Renders the official TUP emblem.
 * Drop the real logo.png into src/assets/ and it will show automatically.
 */
export default function TupLogo({ className = '' }) {
  return (
    <img
      src={logo}
      alt="Technological University of the Philippines"
      className={className}
    />
  );
}
