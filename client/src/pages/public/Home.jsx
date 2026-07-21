import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, assetUrl } from '../../api/client';
import Carousel from '../../components/Carousel';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

export default function Home() {
  useDocumentTitle();
  const [settings, setSettings] = useState(null);
  const [events, setEvents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    Promise.all([
      api.get('/public/settings'),
      api.get('/public/events'),
      api.get('/public/announcements'),
    ])
      .then(([s, e, a]) => {
        setSettings(s);
        setEvents(e.slice(0, 5));
        setAnnouncements(a.slice(0, 5));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const slides = [
    {
      image: HERO_IMAGES.home,
      content: (
        <>
          <h1>{settings?.church_name || 'The Peculiar Church'}</h1>
          <div className="hero-rule" />
          <p className="hero-verse">&ldquo;For where two or three gather in my name, there am I with them.&rdquo; — Matthew 18:20</p>
          {settings?.service_times ? (
            <p className="hero-service-list">
              {settings.service_times.split('\n').filter(Boolean).map((line, i) => (
                <span key={i}>{line}</span>
              ))}
            </p>
          ) : (
            <p>Join us for worship this week.</p>
          )}
          <div className="hero-actions">
            <Link to="/events" className="btn-solid">View Events</Link>
            <Link to="/sermons" className="btn-outline">Watch Sermons</Link>
          </div>
        </>
      ),
    },
    {
      image: HERO_IMAGES.about,
      content: (
        <>
          <h1>Join Our Community</h1>
          <div className="hero-rule" />
          <p className="hero-verse">&ldquo;Let us consider how we may spur one another on toward love and good deeds.&rdquo; — Hebrews 10:24</p>
          <p>Grow in faith through fellowship, prayer, and serving one another.</p>
          <div className="hero-actions">
            <Link to="/about" className="btn-solid">About Us</Link>
            <Link to="/contact" className="btn-outline">Get Involved</Link>
          </div>
        </>
      ),
    },
    {
      image: HERO_IMAGES.sermons,
      content: (
        <>
          <h1>Grow In The Word</h1>
          <div className="hero-rule" />
          <p className="hero-verse">&ldquo;Your word is a lamp for my feet, a light on my path.&rdquo; — Psalm 119:105</p>
          <p>Catch up on past messages and never miss a lesson.</p>
          <div className="hero-actions">
            <Link to="/sermons" className="btn-solid">Watch Sermons</Link>
            <Link to="/login" className="btn-outline">Member Login</Link>
          </div>
        </>
      ),
    },
  ];

  return (
    <>
      <Carousel slides={slides} />

      <div className="page">
        {error && <p className="error">{error}</p>}

        <section>
          <h2>Get Connected</h2>
          <div className="quicklinks-grid">
            <div className="quicklink-card" style={{ '--card-bg': `url(${HERO_IMAGES.home})` }}>
              <div className="quicklink-bg" />
              <img className="quicklink-thumb" src={HERO_IMAGES.home} alt="" />
              <div className="quicklink-body">
                <h3>New Here?</h3>
                <ul>
                  <li><Link to="/about">About Us</Link></li>
                  <li><Link to="/contact">Service Times &amp; Location</Link></li>
                  <li><Link to="/contact">Contact Us</Link></li>
                </ul>
              </div>
            </div>
            <div className="quicklink-card" style={{ '--card-bg': `url(${HERO_IMAGES.events})` }}>
              <div className="quicklink-bg" />
              <img className="quicklink-thumb" src={HERO_IMAGES.events} alt="" />
              <div className="quicklink-body">
                <h3>Get Involved</h3>
                <ul>
                  <li><Link to="/events">Upcoming Events</Link></li>
                  <li><Link to="/sermons">Sermons &amp; Gallery</Link></li>
                  <li><Link to="/contact">Volunteer</Link></li>
                </ul>
              </div>
            </div>
            <div className="quicklink-card" style={{ '--card-bg': `url(${HERO_IMAGES.contact})` }}>
              <div className="quicklink-bg" />
              <img className="quicklink-thumb" src={HERO_IMAGES.contact} alt="" />
              <div className="quicklink-body">
                <h3>Member Access</h3>
                <ul>
                  <li><Link to="/login">Member Login</Link></li>
                  <li><Link to="/login">My Attendance &amp; Giving</Link></li>
                  <li><Link to="/contact">Give Online</Link></li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2>Upcoming Events</h2>
          {loading ? (
            <Spinner label="Loading events..." />
          ) : (
            <div className="glow-container">
              {events.length === 0 ? (
                <EmptyState message="No upcoming events yet — check back soon." />
              ) : (
                <ul className="card-list">
                  {events.map((e) => (
                    <li key={e.id} className="card">
                      {e.image && <img className="card-image" src={assetUrl(e.image)} alt="" />}
                      <div className="card-body">
                        <span className="tag">{e.category}</span>
                        <strong>{e.name}</strong>
                        <div className="card-meta"><strong>Date:</strong> {e.event_date} {e.event_time || ''}</div>
                        {e.venue && <div className="card-meta"><strong>Venue:</strong> {e.venue}</div>}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <section>
          <div className="section-heading-row">
            <h2>Latest News</h2>
          </div>
          {loading ? (
            <Spinner label="Loading news..." />
          ) : (
            <div className="glow-container">
              {announcements.length === 0 ? (
                <EmptyState message="No news yet." />
              ) : (
                <ul className="news-grid">
                  {announcements.map((a) => {
                    const isLong = a.message.length > 140;
                    const isExpanded = !!expanded[a.id];
                    return (
                      <li key={a.id} className="news-card">
                        <div className="news-thumb">
                          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M4 5h16v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5Z" stroke="currentColor" strokeWidth="1.4" />
                            <circle cx="8.5" cy="10" r="1.6" stroke="currentColor" strokeWidth="1.4" />
                            <path d="m5 17 4.2-4.2a1.2 1.2 0 0 1 1.6 0L14 16l1.6-1.6a1.2 1.2 0 0 1 1.6 0L19 16" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                          </svg>
                        </div>
                        <div className="news-card-body">
                          <strong>{a.title}</strong>
                          <p className="news-excerpt">
                            {isLong && !isExpanded ? `${a.message.slice(0, 140).trim()}…` : a.message}
                          </p>
                          <div className="card-meta">Published: {a.publish_date}</div>
                          {isLong && (
                            <button
                              type="button"
                              className="btn-pill"
                              onClick={() => setExpanded((prev) => ({ ...prev, [a.id]: !prev[a.id] }))}
                            >
                              {isExpanded ? 'Show Less' : 'Read More'}
                            </button>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
