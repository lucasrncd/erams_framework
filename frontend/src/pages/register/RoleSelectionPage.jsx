import { useNavigate } from 'react-router-dom';
import '../../css/RoleSelectionPage.css';

/* ─────────────────────────────────────────────────────────────
   Inline SVG Icons
───────────────────────────────────────────────────────────── */
function StudentIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Graduation cap */}
      <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
      <path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5" />
    </svg>
  );
}

function FacultyIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Person */}
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────
   RoleCard — keyboard-accessible, animated, themed card
───────────────────────────────────────────────────────────── */
function RoleCard({ icon, title, description, cta, onClick }) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick()}
      className="role-card bg-white rounded-[var(--radius-lg)]
                 p-8 sm:p-10 flex flex-col items-start text-left h-full select-none"
    >
      {/* Icon badge */}
      <div
        className="role-icon-wrap w-14 h-14 sm:w-16 sm:h-16 rounded-[var(--radius-md)]
                   bg-[#350003] flex items-center justify-center
                   text-[var(--white)] shrink-0 mb-5"
      >
        {icon}
      </div>

      {/* Title */}
      <h2 className="text-xl sm:text-2xl font-[800] text-[var(--text-dark)] m-0 leading-tight mb-3">
        {title}
      </h2>

      {/* Description */}
      <p className="text-sm sm:text-[0.93rem] text-[var(--text-muted)] leading-relaxed m-0 flex-1 mb-6">
        {description}
      </p>

      {/* CTA Button / Link with baseline alignment */}
      <div className="mt-auto pt-2 flex items-center gap-1.5 text-[var(--maroon-light)] font-[700] text-sm sm:text-base">
        <span>{cta}</span>
        <span className="role-cta-arrow ml-1" aria-hidden="true">→</span>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main: RoleSelectionPage
───────────────────────────────────────────────────────────── */
export default function RoleSelectionPage() {
  const navigate = useNavigate();

  return (
    <div
      className="role-page-enter min-h-screen role-bg
                 flex flex-col items-center justify-center
                 py-12 px-4 sm:px-6"
    >
      {/* Centered content wrapper that balances vertical & horizontal space */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center my-auto">
        {/* ── Header Stack ── */}
        <header className="w-full max-w-2xl mx-auto flex flex-col items-center text-center mb-10 md:mb-12">
          <h1
            className="text-white text-3xl sm:text-4xl md:text-5xl font-[900]
                       leading-tight tracking-tight m-0 text-center"
          >
            Choose Your Role
          </h1>

          <p
            className="mt-4 text-white/80 text-sm sm:text-base leading-relaxed
                       max-w-xl mx-auto text-center m-0"
          >
            Select the role that best describes you to start your registration.
            <br className="hidden sm:inline" /> Each role has a tailored
            registration form.
          </p>
        </header>

        {/* ── Role Grid ── */}
        <main
          className="w-full max-w-md md:max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch"
          aria-label="Role selection"
        >
          <RoleCard
            icon={<StudentIcon />}
            title="Student"
            description="I am a learner enrolled in academic coursework seeking access to equipment and resources for labs and projects."
            cta="Continue as Student"
            onClick={() => navigate("/register/student")}
          />

          <RoleCard
            icon={<FacultyIcon />}
            title="Faculty"
            description="I am a professor, instructor, or department personnel managing classrooms and instructional equipment."
            cta="Continue as Faculty"
            onClick={() => navigate("/register/faculty")}
          />
        </main>

        {/* ── Footer ── */}
        <footer className="mt-10 md:mt-12 text-center text-sm text-white/70">
          Already have an account?{" "}
          <a
            href="/login"
            onClick={(e) => {
              e.preventDefault();
              navigate("/login");
            }}
            className="role-footer-link font-bold text-white no-underline hover:underline hover:decoration-white underline-offset-2 transition-opacity hover:opacity-90"
          >
            Sign in here
          </a>
        </footer>
      </div>
    </div>
  );
}

