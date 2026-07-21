/**
 * The church's actual logo (cross over an open book with the church name
 * baked into the artwork). Falls back to a small vector recreation for
 * spots where a tiny raster mark wouldn't read well (e.g. the favicon).
 */
export default function Logo({ size = 40, withWordmark = false, className = '', onDark = false, useImage = false }) {
  if (useImage) {
    return (
      <span className={`logo ${className}`} style={{ display: 'inline-flex', alignItems: 'center' }}>
        <img
          src="/logo.jpg"
          alt="The Peculiar Church"
          style={{ height: size, width: 'auto', objectFit: 'contain', borderRadius: 6 }}
        />
      </span>
    );
  }

  const style = onDark
    ? { display: 'inline-flex', alignItems: 'center', gap: '0.6rem', '--logo-cross': '#faf7f2', '--logo-book': '#2ea0d6', '--logo-text': '#faf7f2' }
    : { display: 'inline-flex', alignItems: 'center', gap: '0.6rem' };

  return (
    <span className={`logo ${className}`} style={style}>
      <svg width={size} height={size} viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g fill="none" stroke="var(--logo-book, #1e88c7)" strokeWidth="7" strokeLinecap="round">
          <path d="M40,150 Q130,185 200,255" />
          <path d="M58,172 Q132,198 200,255" />
          <path d="M78,194 Q138,212 200,255" />
          <path d="M102,214 Q148,226 200,255" />
          <path d="M360,150 Q270,185 200,255" />
          <path d="M342,172 Q268,198 200,255" />
          <path d="M322,194 Q262,212 200,255" />
          <path d="M298,214 Q252,226 200,255" />
        </g>
        <rect x="185" y="30" width="30" height="190" rx="4" fill="var(--logo-cross, #14100f)" />
        <rect x="120" y="95" width="160" height="30" rx="4" fill="var(--logo-cross, #14100f)" />
      </svg>
      {withWordmark && <span className="logo-wordmark">THE PECULIAR CHURCH</span>}
    </span>
  );
}
