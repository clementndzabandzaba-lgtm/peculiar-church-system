export default function EmptyState({ message = 'Nothing here yet.' }) {
  return (
    <div className="empty-state">
      <svg className="empty-state-icon" width="56" height="56" viewBox="0 0 400 300" aria-hidden="true">
        <g fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round">
          <path d="M40,150 Q130,185 200,255" />
          <path d="M78,194 Q138,212 200,255" />
          <path d="M360,150 Q270,185 200,255" />
          <path d="M322,194 Q262,212 200,255" />
        </g>
        <rect x="185" y="20" width="30" height="200" rx="4" fill="var(--accent)" />
        <rect x="120" y="90" width="160" height="30" rx="4" fill="var(--accent)" />
      </svg>
      <p>{message}</p>
    </div>
  );
}
