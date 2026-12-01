import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [target, setTarget] = useState(document.body);
  const timers = useRef(new Map());
  const nextId = useRef(0);

  useEffect(() => {
    const timeouts = timers.current;
    const receive = ({ detail }) => {
      const id = ++nextId.current;
      setNotifications((current) => [...current, { ...detail, id }]);
      timeouts.set(id, setTimeout(() => {
        setNotifications((current) => current.filter((item) => item.id !== id));
        timeouts.delete(id);
      }, detail.type === 'error' ? 6000 : 4000));
    };
    // Dialogs make everything outside them inert, including notification controls.
    const observer = new MutationObserver(() => {
      setTarget(document.querySelector('dialog[open]') || document.body);
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open'] });
    window.addEventListener('erams:notification', receive);
    return () => {
      observer.disconnect();
      window.removeEventListener('erams:notification', receive);
      timeouts.forEach(clearTimeout);
      timeouts.clear();
    };
  }, []);

  const dismiss = (id) => {
    clearTimeout(timers.current.get(id));
    timers.current.delete(id);
    setNotifications((current) => current.filter((item) => item.id !== id));
  };

  return createPortal(
    <div
      aria-label="Notifications"
      className="fixed z-[100] inset-auto bottom-6 left-1/2 m-0 w-[calc(100%_-_2rem)] max-w-lg -translate-x-1/2 border-0 bg-transparent p-0"
    >
      <div className="flex flex-col gap-2.5">
        {notifications.map(({ id, message, type }) => {
          const isError = type === 'error';
          return (
            <div
              key={id}
              role={isError ? 'alert' : 'status'}
              className={`flex items-center gap-3 rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-[#222222] shadow-md ${
                isError ? 'border-[#550000]' : 'border-[#550000]/30'
              }`}
            >
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#550000] text-white"
                aria-hidden="true"
              >
                {isError ? (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <circle cx="12" cy="16" r="0.75" fill="currentColor" stroke="none" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </span>

              <div className="min-w-0 flex-1">
                <span className="block text-[10px] font-bold uppercase tracking-wider text-[#550000]">
                  {isError ? 'Notice' : 'Success'}
                </span>
                <span className="block text-sm font-medium text-[#222222] break-words">
                  {message}
                </span>
              </div>

              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(id)}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#550000] hover:bg-[#550000] hover:text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#550000]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>,
    target
  );
}
