// Diagonal lines crossing each other like a ribbon/plaid weave, cycling
// through the site's own palette (navy/blue/gold) instead of a literal
// rainbow — a "rainbow" read entirely in-theme.
const COLORS = ['#0a2540', '#0d3b5c', '#1e88c7', '#2ea0d6', '#b8905b', '#96723f', '#ddc08a'];

export default function CrossingLines({ className = '' }) {
  const width = 1200;
  const height = 160;
  const span = width / COLORS.length;

  const forward = COLORS.map((color, i) => {
    const x = i * span;
    return (
      <line
        key={`f-${i}`}
        x1={x - height} y1={height}
        x2={x + height} y2={0}
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        opacity={0.55}
      />
    );
  });

  const backward = COLORS.map((color, i) => {
    const x = i * span + span / 2;
    return (
      <line
        key={`b-${i}`}
        x1={x - height} y1={0}
        x2={x + height} y2={height}
        stroke={color}
        strokeWidth={7}
        strokeLinecap="round"
        opacity={0.35}
      />
    );
  });

  return (
    <svg
      width="100%" height="100%"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      {forward}
      {backward}
    </svg>
  );
}
