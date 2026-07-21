import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Logo from './Logo';
import BackToTop from './BackToTop';

/**
 * Shared sidebar + topbar chrome for the admin and member portal layouts.
 * On narrow screens the sidebar becomes an off-canvas drawer toggled by
 * the hamburger button in the topbar, since a fixed 230px sidebar was
 * eating most of a phone screen.
 */
export default function DashboardShell({ wordmark, links, topbarContent }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="dash-shell">
      <aside className={`dash-sidebar ${open ? 'is-open' : ''}`}>
        <div className="dash-brand">
          <div className="dash-brand-badge">
            <Logo useImage size={72} />
          </div>
          <span className="logo-wordmark">{wordmark}</span>
        </div>
        <nav>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to}>{l.label}</NavLink>
          ))}
        </nav>
      </aside>

      {open && <div className="dash-overlay" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="dash-content">
        <header className="dash-topbar">
          <button
            className="sidebar-toggle"
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
          <div className="dash-topbar-inner">{topbarContent}</div>
        </header>
        <main className="dash-main">
          <div key={location.pathname} className="page-transition">
            <Outlet />
          </div>
        </main>
      </div>
      <BackToTop />
    </div>
  );
}
