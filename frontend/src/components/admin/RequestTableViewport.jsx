import { useEffect, useId, useRef, useState } from 'react';

export default function RequestTableViewport({ children }) {
  const viewport = useRef(null);
  const id = useId();
  const [edges, setEdges] = useState({ left: false, right: false });

  useEffect(() => {
    const element = viewport.current;
    const measure = () => {
      const left = element.scrollLeft > 1;
      const right = element.scrollLeft + element.clientWidth < element.scrollWidth - 1;
      setEdges((previous) => previous.left === left && previous.right === right ? previous : { left, right });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    if (element.firstElementChild) observer.observe(element.firstElementChild);
    element.addEventListener('scroll', measure, { passive: true });
    return () => { observer.disconnect(); element.removeEventListener('scroll', measure); };
  }, []);

  const move = (direction) => {
    const element = viewport.current;
    element.scrollBy({ left: direction * element.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  return (
    <section aria-label="Request table">
      <div className="sticky top-0 z-20 flex items-center justify-end rounded-t-xl bg-white py-1.5 pr-[12%]">
        <div className="flex gap-2">
          <button type="button" title="Scroll left" aria-label="Scroll table left" aria-controls={id} disabled={!edges.left} onClick={() => move(-1)}
            className="inline-flex h-7 w-10 items-center justify-center rounded-md border border-[#550000] text-lg leading-none font-semibold text-[#550000] hover:bg-[#550000] hover:text-white disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2">
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" title="Scroll right" aria-label="Scroll table right" aria-controls={id} disabled={!edges.right} onClick={() => move(1)}
            className="inline-flex h-7 w-10 items-center justify-center rounded-md border border-[#550000] text-lg leading-none font-semibold text-[#550000] hover:bg-[#550000] hover:text-white disabled:cursor-default disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2">
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
      <div ref={viewport} id={id} tabIndex={0} role="region" aria-label="Scrollable request columns"
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
          event.preventDefault(); move(event.key === 'ArrowLeft' ? -1 : 1);
        }}
        className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm focus-visible:outline-2 focus-visible:outline-[#550000]">
        {children}
      </div>
    </section>
  );
}
