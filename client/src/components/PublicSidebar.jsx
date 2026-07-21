import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import Logo from './Logo';

export default function PublicSidebar({ open, onClose }) {
  const [exploreOpen, setExploreOpen] = useState(true);

  return (
    <>
      {open && <div className="sidebar-scrim" onClick={onClose} aria-hidden="true" />}
      <aside className={`public-sidebar ${open ? 'is-open' : ''}`}>
        <div className="public-sidebar-header">
          <Logo useImage size={40} />
          <button className="public-sidebar-close" onClick={onClose} aria-label="Close menu">&times;</button>
        </div>
        <nav>
          <NavLink to="/" end onClick={onClose}>Home</NavLink>

          <button
            type="button"
            className="sidebar-dropdown-toggle"
            aria-expanded={exploreOpen}
            onClick={() => setExploreOpen((v) => !v)}
          >
            Explore
            <span className={`chevron ${exploreOpen ? 'is-open' : ''}`}>&#9662;</span>
          </button>
          <div className={`sidebar-dropdown ${exploreOpen ? 'is-open' : ''}`}>
            <NavLink to="/about" onClick={onClose}>About Us</NavLink>
            <NavLink to="/events" onClick={onClose}>Events</NavLink>
            <NavLink to="/sermons" onClick={onClose}>Sermons &amp; Gallery</NavLink>
          </div>

          <NavLink to="/contact" onClick={onClose}>Contact Us</NavLink>
          <NavLink to="/donate" onClick={onClose} className={({ isActive }) => `sidebar-donate-link${isActive ? ' active' : ''}`}>Donate</NavLink>
        </nav>
        <div className="sidebar-auth-actions">
          <NavLink to="/login" onClick={onClose} className="sidebar-auth-btn sidebar-auth-btn-outline">Login</NavLink>
          <NavLink to="/register" onClick={onClose} className="sidebar-auth-btn sidebar-auth-btn-solid">Register</NavLink>
        </div>
      </aside>
    </>
  );
}
