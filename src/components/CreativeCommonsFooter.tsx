export function CreativeCommonsFooter() {
  return (
    <div
      className="fixed bottom-2.5 right-3 z-40 pointer-events-auto select-none"
      aria-label="Creative Commons Attribution license built by Avilanofa"
    >
      <div className="story-panel rounded-xl px-2.5 py-1.5 flex items-center gap-2 text-[11px] sm:text-xs font-bold text-slate-800 shadow-md">
        {/* Creative Commons (CC) Circle Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-slate-900"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="5" />
          <path
            d="M27 25.5c-1.3-1.4-3-2.1-5-2.1-4.3 0-7.2 3.3-7.2 8.6s2.9 8.6 7.2 8.6c2.1 0 3.8-.7 5.1-2.2l3.1 3c-2.1 2.4-5 3.7-8.4 3.7-7 0-11.9-5.1-11.9-13.1s4.9-13.1 11.9-13.1c3.4 0 6.2 1.2 8.3 3.5l-3.1 3.1zm19.8 0c-1.3-1.4-3-2.1-5-2.1-4.3 0-7.2 3.3-7.2 8.6s2.9 8.6 7.2 8.6c2.1 0 3.8-.7 5.1-2.2l3.1 3c-2.1 2.4-5 3.7-8.4 3.7-7 0-11.9-5.1-11.9-13.1s4.9-13.1 11.9-13.1c3.4 0 6.2 1.2 8.3 3.5l-3.1 3.1z"
            fill="currentColor"
          />
        </svg>

        {/* Creative Commons Attribution (BY) Person Icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 64 64"
          className="w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 text-slate-900 -ml-0.5"
          aria-hidden="true"
        >
          <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="5" />
          <circle cx="32" cy="19" r="5" fill="currentColor" />
          <path
            d="M22 28c0-1.5 1.2-2.5 2.7-2.5h14.6c1.5 0 2.7 1 2.7 2.5v11.5h-4V51H26V39.5h-4V28z"
            fill="currentColor"
          />
        </svg>

        <span className="whitespace-nowrap">
          CC BY · Built by <strong className="text-amber-900">Avilanofa</strong>
        </span>
      </div>
    </div>
  );
}
