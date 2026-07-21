const FACET_COUNT = 16;
const FACET_FILLS = ['#ffffff', '#c4b5fd', '#f0abfc'];

/**
 * Generative "stained-glass rosette" built from the same cross-over-book
 * motif as the logo, used as translucent decorative background art so it
 * always blends with whatever purple gradient it's placed on.
 */
export default function RosetteMotif({ size = 420, className = '' }) {
  const cx = 300;
  const cy = 300;
  const rInner = 95;
  const rOuter = 270;

  const facets = Array.from({ length: FACET_COUNT }).map((_, i) => {
    const a1 = (i / FACET_COUNT) * 2 * Math.PI;
    const a2 = ((i + 1) / FACET_COUNT) * 2 * Math.PI;
    const x1 = cx + rInner * Math.cos(a1);
    const y1 = cy + rInner * Math.sin(a1);
    const x2 = cx + rOuter * Math.cos(a1);
    const y2 = cy + rOuter * Math.sin(a1);
    const x3 = cx + rOuter * Math.cos(a2);
    const y3 = cy + rOuter * Math.sin(a2);
    const x4 = cx + rInner * Math.cos(a2);
    const y4 = cy + rInner * Math.sin(a2);
    return (
      <polygon
        key={i}
        points={`${x1},${y1} ${x2},${y2} ${x3},${y3} ${x4},${y4}`}
        fill={FACET_FILLS[i % FACET_FILLS.length]}
        opacity={0.05 + (i % 4) * 0.02}
      />
    );
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 600 600"
      className={className}
      aria-hidden="true"
      style={{ pointerEvents: 'none' }}
    >
      <circle cx={cx} cy={cy} r={rOuter} fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.25" />
      <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.25" />
      {facets}

      {/* Cross-over-book motif, scaled up and centered */}
      <g transform="translate(150 205) scale(1.25)" opacity="0.55">
        <g fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round">
          <path d="M40,150 Q130,185 200,255" />
          <path d="M58,172 Q132,198 200,255" />
          <path d="M78,194 Q138,212 200,255" />
          <path d="M102,214 Q148,226 200,255" />
          <path d="M360,150 Q270,185 200,255" />
          <path d="M342,172 Q268,198 200,255" />
          <path d="M322,194 Q262,212 200,255" />
          <path d="M298,214 Q252,226 200,255" />
        </g>
        <rect x="185" y="30" width="30" height="190" rx="4" fill="#ffffff" />
        <rect x="120" y="95" width="160" height="30" rx="4" fill="#ffffff" />
      </g>
    </svg>
  );
}
