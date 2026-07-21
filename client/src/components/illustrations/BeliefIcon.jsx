const ICONS = {
  book: (
    <path d="M4 5.5C4 4.7 4.7 4 5.5 4H11a1 1 0 0 1 1 1v14a1 1 0 0 0-1-1H5.5A1.5 1.5 0 0 1 4 16.5v-11zM20 5.5c0-.8-.7-1.5-1.5-1.5H13a1 1 0 0 0-1 1v14a1 1 0 0 1 1-1h5.5a1.5 1.5 0 0 0 1.5-1.5v-11z" />
  ),
  community: (
    <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-8 2-8 5v1h16v-1c0-3-4-5-8-5zM18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM22 20v-1c0-2-1.7-3.7-4-4.4M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20v-1c0-2 1.7-3.7 4-4.4" />
  ),
  mission: (
    <path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4v6l4 2" />
  ),
};

export default function BeliefIcon({ name, size = 22 }) {
  return (
    <span className="belief-icon">
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ICONS[name]}
      </svg>
    </span>
  );
}
