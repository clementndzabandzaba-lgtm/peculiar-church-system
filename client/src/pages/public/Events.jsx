import { useEffect, useState } from 'react';
import { api, assetUrl } from '../../api/client';
import PageBanner from '../../components/PageBanner';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

export default function Events() {
  useDocumentTitle('Events');
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [formState, setFormState] = useState({});
  const [message, setMessage] = useState({});

  useEffect(() => {
    api.get('/public/events').then(setEvents).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, []);

  function updateField(eventId, field, value) {
    setFormState((prev) => ({ ...prev, [eventId]: { ...prev[eventId], [field]: value } }));
  }

  async function register(eventId) {
    const data = formState[eventId] || {};
    try {
      await api.post(`/public/events/${eventId}/register`, {
        guest_name: data.guest_name,
        guest_email: data.guest_email,
        guest_phone: data.guest_phone,
      });
      setMessage((prev) => ({ ...prev, [eventId]: 'Registered! See you there.' }));
    } catch (err) {
      setMessage((prev) => ({ ...prev, [eventId]: err.message }));
    }
  }

  return (
    <>
      <PageBanner title="Events" subtitle="See what's happening and register to join us." image={HERO_IMAGES.events} />
      <div className="page">
        {error && <p className="error">{error}</p>}
        {loading ? (
          <Spinner label="Loading events..." />
        ) : (
          <div className="glow-container">
            {events.length === 0 ? (
              <EmptyState message="No upcoming events at the moment." />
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
                      {e.description && <p style={{ margin: '0.25rem 0 0' }}>{e.description}</p>}
                      <div className="inline-form">
                        <input placeholder="Your name" onChange={(ev) => updateField(e.id, 'guest_name', ev.target.value)} />
                        <input placeholder="Your email" onChange={(ev) => updateField(e.id, 'guest_email', ev.target.value)} />
                        <button onClick={() => register(e.id)}>Register</button>
                      </div>
                      {message[e.id] && <p className="hint">{message[e.id]}</p>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );
}
