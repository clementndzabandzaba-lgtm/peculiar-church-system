import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Logo from '../components/Logo';
import PublicSidebar from '../components/PublicSidebar';
import { HERO_IMAGES } from '../constants/heroImages';
import BackToTop from '../components/BackToTop';
import { api } from '../api/client';

export default function PublicLayout() {
  const { user, isStaff, isMember } = useAuth();
  const portalHome = isStaff ? '/admin/dashboard' : isMember ? '/member/dashboard' : '/login';
  const [menuOpen, setMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settings, setSettings] = useState(null);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
    setSidebarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    api.get('/public/settings').then(setSettings).catch(() => {});
  }, []);

  return (
    <div className="public-shell">
      <PublicSidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="public-topbar" style={{ backgroundImage: `url(${HERO_IMAGES.home})` }}>
        <div className="topbar-scrim" />
        <div className="topbar-brand-group">
          <button
            className="sidebar-open-btn"
            aria-label="Open menu"
            aria-expanded={sidebarOpen}
            onClick={() => setSidebarOpen(true)}
          >
            <span />
            <span />
            <span />
          </button>
          <NavLink to="/" className="brand-block">
            <Logo useImage size={56} />
            <span className="brand-tagline">Reaching the world through the Word and prayer</span>
          </NavLink>
        </div>
        <NavLink to={portalHome} className="nav-cta" style={{ padding: '0.5rem 1.3rem', borderRadius: 999 }}>
          {user ? 'My Portal' : 'Login'}
        </NavLink>
      </div>
      <header className="public-header">
        <button
          className="nav-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>
        <nav className={menuOpen ? 'is-open' : ''}>
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/about">About Us</NavLink>
          <NavLink to="/events">Events</NavLink>
          <NavLink to="/sermons">Sermons &amp; Gallery</NavLink>
          <NavLink to="/contact">Contact Us</NavLink>
          <NavLink to="/donate" className={({ isActive }) => `nav-donate-link${isActive ? ' active' : ''}`}>Donate</NavLink>
        </nav>
      </header>
      <main className="public-main">
        <div className="public-main-mesh" />
        <div className="public-main-watermark">
          <img src="/logo.jpg" alt="" />
          <span>Reaching the world through the Word and prayer</span>
        </div>
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
      <footer className="public-footer">
        <div className="footer-grid">
          <div className="footer-address-col">
            <Logo useImage size={72} />
            <div>
              <h4>Physical Address</h4>
              <span style={{ opacity: 0.85 }}>{settings?.church_address || 'Address coming soon.'}</span>
            </div>
          </div>
          <div>
            <h4>Contact Us</h4>
            {settings?.church_phone &&
              settings.church_phone.split('\n').filter(Boolean).map((phone, i) => (
                <a key={i} href={`tel:${phone.replace(/\s+/g, '')}`} style={{ display: 'block' }}>
                  Tel: {phone}
                </a>
              ))}
            {settings?.church_email && (
              <a href={`mailto:${settings.church_email}`} style={{ display: 'block' }}>
                Email: {settings.church_email}
              </a>
            )}
            {!settings?.church_phone && !settings?.church_email && <span style={{ opacity: 0.85 }}>Contact details coming soon.</span>}
            {settings?.service_times && (
              <>
                <h4 style={{ marginTop: '0.9rem' }}>Service Times</h4>
                {settings.service_times.split('\n').filter(Boolean).map((line, i) => (
                  <span key={i} style={{ opacity: 0.85, display: 'block' }}>{line}</span>
                ))}
              </>
            )}
          </div>
          <div>
            <h4>Quick Links</h4>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/about">About Us</NavLink>
            <NavLink to="/events">Events</NavLink>
            <NavLink to="/sermons">Sermons &amp; Gallery</NavLink>
            <NavLink to="/contact">Contact Us</NavLink>
            <NavLink to="/donate">Donate</NavLink>
          </div>
          <div>
            <h4>Our Social Networks</h4>
            <span style={{ opacity: 0.85, display: 'block', marginBottom: '0.75rem' }}>
              Like and follow us on our social media platforms
            </span>
            <div className="footer-social-icons">
              <a href="#" aria-label="WhatsApp Channel" onClick={(e) => e.preventDefault()}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5.1-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.7.8-.8 1-.2.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5.1-.1.2-.3.4-.4.1-.1.2-.3.2-.4.1-.2 0-.3 0-.5s-.6-1.5-.9-2.1c-.2-.5-.5-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.2-.9.9-.9 2.2s1 2.6 1.1 2.7c.1.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2-.1-.1-.2-.2-.4-.3Z"/></svg>
              </a>
              <a href="#" aria-label="Facebook" onClick={(e) => e.preventDefault()}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.1h-3.1V8c0-.9.25-1.5 1.55-1.5H17V3.7C16.6 3.6 15.6 3.5 14.4 3.5c-2.5 0-4.2 1.5-4.2 4.3v2.1H7.5V13h2.7v8h3.3Z"/></svg>
              </a>
              <a href="#" aria-label="YouTube" onClick={(e) => e.preventDefault()}>
                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.6a2.8 2.8 0 0 0-2-2C17.9 5.2 12 5.2 12 5.2s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.4 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.4ZM10 15V9l5.2 3-5.2 3Z"/></svg>
              </a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          &copy; {new Date().getFullYear()} The Peculiar Church. All rights reserved.
        </div>
      </footer>
      <BackToTop />
    </div>
  );
}
