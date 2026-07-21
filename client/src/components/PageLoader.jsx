import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { HERO_IMAGES } from '../constants/heroImages';

/**
 * Full-screen branded loader shown for a fixed duration on every route
 * change (not tied to data-fetch timing — this is a deliberate, requested
 * transition delay, separate from the per-page Spinner used for actual
 * network waits).
 *
 * prevPathname is seeded synchronously from the initial location, so it
 * still reads correctly even under React 18 StrictMode's dev-only double
 * effect invocation on mount — a ref flag flipped *inside* the effect
 * does not survive that double-invoke, but comparing against a value set
 * during render does.
 */
export default function PageLoader({ duration = 3000 }) {
  const location = useLocation();
  const prevPathname = useRef(location.pathname);
  const [visible, setVisible] = useState(false);
  const [kind, setKind] = useState('ring');

  useEffect(() => {
    if (prevPathname.current === location.pathname) return; // initial mount, not a real navigation
    prevPathname.current = location.pathname;

    setKind((prev) => (prev === 'ring' ? 'pulse-rings' : 'ring'));
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), duration);
    return () => clearTimeout(timer);
  }, [location.pathname, duration]);

  if (!visible) return null;

  return (
    <div className="page-loader-overlay" role="status" aria-live="polite">
      <div
        className="page-loader-photo"
        style={{ backgroundImage: `url(${HERO_IMAGES.home})` }}
      />
      <div className="page-loader-scrim" />
      <div className="page-loader-content">
        <div className="page-loader-logo-wrap">
          <img src="/logo.jpg" alt="" className="page-loader-logo" />
        </div>
        {kind === 'ring' ? (
          <div className="page-loader-ring" />
        ) : (
          <div className="page-loader-pulse-rings">
            <span />
            <span />
            <span />
          </div>
        )}
        <p className="page-loader-text">The Peculiar Church</p>
        <p className="page-loader-subtext">Please wait a moment&hellip;</p>
      </div>
    </div>
  );
}
