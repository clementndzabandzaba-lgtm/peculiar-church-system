export default function CrossIcon({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="crossIconGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--gold-light)" />
          <stop offset="55%" stopColor="var(--gold)" />
          <stop offset="100%" stopColor="var(--gold-dark)" />
        </linearGradient>
      </defs>
      {/* Open Bible — line art, echoing the book element in the church logo */}
      <path
        d="M32 17 C24 11 15 11 9 15 V45 C15 41 24 41 32 47 Z"
        fill="rgba(184,144,91,0.08)"
        stroke="url(#crossIconGold)"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path
        d="M32 17 C40 11 49 11 55 15 V45 C49 41 40 41 32 47 Z"
        fill="rgba(184,144,91,0.08)"
        stroke="url(#crossIconGold)"
        strokeWidth="2.4"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <path d="M32 17 V47" stroke="url(#crossIconGold)" strokeWidth="1.6" />
      <path d="M15 21 H26 M15 27 H26 M15 33 H24" stroke="var(--gold-light)" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
      <path d="M38 21 H49 M38 27 H49 M40 33 H49" stroke="var(--gold-light)" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}
