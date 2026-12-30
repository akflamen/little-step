export function PhoneIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M6.6 3.5h2.2c.5 0 .9.3 1 .8l.9 3.2c.1.4 0 .8-.4 1L8.9 9.6a11.6 11.6 0 0 0 5.5 5.5l1.1-1.4c.2-.3.6-.5 1-.4l3.2.9c.5.1.8.5.8 1v2.2c0 1.1-.9 2-2 2A15.5 15.5 0 0 1 4.6 5.5c0-1.1.9-2 2-2Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function MicIcon({ className, off = false }: { className?: string; off?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <rect x="9" y="3" width="6" height="11" rx="3" stroke="currentColor" strokeWidth="1.7" />
      <path
        d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      {off && (
        <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function EndCallIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M3.5 14.6c4.7-4 12.3-4 17 0l.4 1.6c.1.5-.2 1-.7 1.2l-2.6.8c-.4.1-.9 0-1.2-.3l-1.4-1.5a12 12 0 0 0-4.1 0l-1.4 1.5c-.3.3-.8.4-1.2.3l-2.6-.8a1 1 0 0 1-.7-1.2l.4-1.6Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LeafMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <circle cx="16" cy="16" r="15" stroke="currentColor" strokeOpacity="0.35" />
      <path
        d="M20.8 9.2c-6 0-10.2 2.9-10.2 8.2 0 1.5.5 2.9 1.4 4 1.2-4.2 3.5-6.5 6.4-7.8-2.6 1.8-4.4 4-5.2 7.8 1 .6 2.2 1 3.4 1 4.4 0 6.4-4.6 4.2-13.2Z"
        fill="currentColor"
      />
    </svg>
  );
}
