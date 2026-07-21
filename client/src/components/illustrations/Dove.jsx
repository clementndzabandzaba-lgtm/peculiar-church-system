export default function Dove({ className }) {
  return (
    <svg
      className={className}
      viewBox="0 0 200 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Tail, fanned feathers */}
      <path d="M65 80c-20-8-40-12-50-10 15 8 33 16 50 18Z" fill="currentColor" />
      <path d="M63 85c-23 0-43 5-55 10 17 3 37 3 57-2Z" fill="currentColor" />
      <path d="M60 90c-18 5-38 15-48 25 16-5 36-13 53-19Z" fill="currentColor" />
      {/* Body */}
      <ellipse cx="110" cy="78" rx="40" ry="20" transform="rotate(-8 110 78)" fill="currentColor" />
      {/* Wing, fanned flight feathers */}
      <path d="M92 72c-22-7-42-14-57-27 15 10 33 20 53 30Z" fill="currentColor" />
      <path d="M95 68c-20-13-35-30-40-48 15 12 30 27 45 41Z" fill="currentColor" />
      <path d="M98 65c-13-20-16-45-3-60 3 17 2 42 6 63Z" fill="currentColor" />
      {/* Head */}
      <circle cx="152" cy="60" r="12" fill="currentColor" />
      {/* Beak */}
      <path d="M164 58 180 62 164 66Z" fill="currentColor" />
    </svg>
  );
}
