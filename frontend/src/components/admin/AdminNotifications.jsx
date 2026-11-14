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
    <div aria-label="Notifications"
      className="fixed z-[100] inset-auto bottom-6 left-1/2 m-0 w-[calc(100%_-_2rem)] max-w-lg -translate-x-1/2 border-0 bg-transparent p-0">
      <div className="flex flex-col gap-2">
        {notifications.map(({ id, message, type }) => (
          <div key={id} role={type === 'error' ? 'alert' : 'status'}
            className={`flex items-center gap-3 rounded-xl border-l-4 bg-[#222222] px-4 py-3 text-sm font-medium text-white shadow-xl ${type === 'error' ? 'border-red-400' : 'border-emerald-400'}`}>
            <span className="flex-1">{message}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(id)}
              className="rounded px-2 py-1 text-xl text-white hover:bg-white/20 focus-visible:outline-2">X</button>
          </div>
        ))}
      </div>
    </div>, target
  );
}
