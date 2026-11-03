import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../../config/supabaseClient';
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
  const location = useLocation();

  const [googleUser, setGoogleUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [accountEmail, setAccountEmail] = useState('');

  // Detect unregistered Google user redirection & show modal
  useEffect(() => {
    const email = location.state?.email || sessionStorage.getItem('google_reg_email') || sessionStorage.getItem('google_auth_email');
    if (location.state?.showNotRegisteredModal && email) {
      setShowModal(true);
      setAccountEmail(email);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setGoogleUser(session.user);
          sessionStorage.setItem('google_auth_email', session.user.email);
          sessionStorage.setItem('google_auth_user_id', session.user.id);
        } else {
          const storedEmail = sessionStorage.getItem('google_auth_email') || sessionStorage.getItem('google_reg_email');
          const storedId = sessionStorage.getItem('google_auth_user_id') || sessionStorage.getItem('google_reg_uid');
          if (storedEmail && storedId) {
            setGoogleUser({ email: storedEmail, id: storedId });
          }
        }
      } catch (err) {
        console.error('Error retrieving Google session:', err);
      }
    };

    fetchSession();

    // Listen for auth events (e.g. hash parsed from OAuth redirect)
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setGoogleUser(session.user);
        sessionStorage.setItem('google_auth_email', session.user.email);
        sessionStorage.setItem('google_auth_user_id', session.user.id);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const handleRoleSelect = (rolePath) => {
    const userEmail = googleUser?.email || sessionStorage.getItem('google_auth_email') || sessionStorage.getItem('google_reg_email');
    const userId = googleUser?.id || sessionStorage.getItem('google_auth_user_id') || sessionStorage.getItem('google_reg_uid');

    navigate(rolePath, {
      state: {
        email: userEmail,
        auth_user_id: userId,
      },
    });
  };

  return (
    <div
      className="role-page-enter min-h-screen role-bg
                 flex flex-col items-center justify-center
                 py-12 px-4 sm:px-6 relative"
    >
      {/* Centered content wrapper that balances vertical & horizontal space */}
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center my-auto">
        {/* ── Header Stack ── */}
        <header className="w-full max-w-2xl mx-auto flex flex-col items-center text-center mb-8 md:mb-10">
          <h1
            className="text-white text-3xl sm:text-4xl md:text-5xl font-[900]
                       leading-tight tracking-tight m-0 text-center"
          >
            Choose Your Role
          </h1>

          <p
            className="mt-4 text-white/80 text-sm sm:text-base leading-relaxed
                       max-w-xl mx-auto text-center m-0 mb-4"
          >
            Select the role that best describes you to start your registration.
            <br className="hidden sm:inline" /> Each role has a tailored
            registration form.
          </p>

          {/* Connected Google Account Badge */}
          {googleUser?.email && (
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-xs text-white animate-fade-in shadow-sm">
              <svg className="w-3.5 h-3.5 text-emerald-400 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>
                Registering with Google account: <strong className="font-semibold text-white">{googleUser.email}</strong>
              </span>
            </div>
          )}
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
            onClick={() => handleRoleSelect("/register/student")}
          />

          <RoleCard
            icon={<FacultyIcon />}
            title="Faculty"
            description="I am a professor, instructor, or department personnel managing classrooms and instructional equipment."
            cta="Continue as Faculty"
            onClick={() => handleRoleSelect("/register/faculty")}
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

      {/* ── "Account Not Found" Pop-up Modal ── */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
        >
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#d3d3d3] shadow-2xl max-w-md w-full p-6 sm:p-8 text-center relative">
            {/* Top-Right 'X' Close Button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              aria-label="Close modal"
              className="absolute top-4 right-4 p-1.5 text-[#666666] hover:text-[#222222] hover:bg-[#f7f3f3] rounded-full transition-colors cursor-pointer"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Circular Alert Icon */}
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center text-2xl mb-4">
              <svg className="w-7 h-7 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>

            {/* Heading */}
            <h2 className="text-2xl font-bold text-[#550000] mb-2">
              Account Not Found
            </h2>

            {/* Subtext / Message */}
            <p className="text-sm text-[#666666] leading-relaxed">
              There is no registered account associated with:
              <span className="font-semibold text-[#222222] block mt-1 break-all">
                {accountEmail}
              </span>
            </p>
            <p className="text-sm text-[#666666] mt-3 leading-relaxed">
              Please select your role below to complete your registration first.
            </p>

            {/* Action Button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-full py-2.5 bg-[#550000] hover:bg-[#3a0000] text-white font-semibold text-sm rounded-xl transition-all shadow-sm mt-5 cursor-pointer"
            >
              Continue Registration
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
