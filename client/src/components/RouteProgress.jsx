import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Thin top-of-page progress bar shown briefly on every route change.
 * There's no real network wait for client-side navigation, so this is a
 * fixed-duration animation rather than tied to an actual loading promise —
 * it exists purely to give the user feedback that a navigation happened.
 */
export default function RouteProgress() {
  const location = useLocation();
  const isFirstRender = useRef(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 450);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return <div className={`route-progress ${visible ? 'is-active' : ''}`} aria-hidden="true" />;
}
