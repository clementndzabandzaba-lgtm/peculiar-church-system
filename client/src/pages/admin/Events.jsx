import { useRef, useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

const CATEGORIES = ['Sunday Service', 'Youth Meeting', 'Choir Practice', 'Bible Study', 'Prayer Meeting', 'Conference', 'Outreach', 'Other'];
const STATUSES = ['Draft', 'Published', 'Closed', 'Cancelled'];

export default function Events() {
  const { token } = useAuth();
  const [activeEvent, setActiveEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [registrationsLoading, setRegistrationsLoading] = useState(false);
  const [error, setError] = useState('');
  const activeEventIdRef = useRef(null);

  async function loadRegistrations(eventId) {
    setRegistrationsLoading(true);
    try {
      const data = await api.get(`/events/${eventId}/registrations`, token);
      if (activeEventIdRef.current !== eventId) return; // a different event has been opened since
      setRegistrations(data);
    } catch (err) {
      if (activeEventIdRef.current !== eventId) return;
      setError(err.message);
    } finally {
      if (activeEventIdRef.current === eventId) setRegistrationsLoading(false);
    }
  }

  function openEvent(event) {
    activeEventIdRef.current = event.id;
    setActiveEvent(event);
    loadRegistrations(event.id);
  }

  async function setStatus(regId, status) {
    try {
      await api.put(`/events/${activeEvent.id}/registrations/${regId}`, { status }, token);
      loadRegistrations(activeEvent.id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <CrudPage
        title="Events"
        resourcePath="/events"
        searchable
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'category', label: 'Category' },
          { key: 'event_date', label: 'Date' },
          { key: 'venue', label: 'Venue' },
          { key: 'status', label: 'Status' },
        ]}
        formFields={[
          { key: 'name', label: 'Event Name', required: true },
          { key: 'category', label: 'Category', type: 'select', options: CATEGORIES.map((c) => ({ value: c, label: c })) },
          { key: 'event_date', label: 'Date', type: 'date', required: true },
          { key: 'event_time', label: 'Time', type: 'time' },
          { key: 'venue', label: 'Venue' },
          { key: 'speaker', label: 'Speaker' },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'status', label: 'Status', type: 'select', options: STATUSES.map((s) => ({ value: s, label: s })) },
        ]}
        extraActions={(r) => <button onClick={() => openEvent(r)}>Registrations</button>}
      />

      {activeEvent && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2>Registrations for "{activeEvent.name}"</h2>
          {error && <p className="error">{error}</p>}
          {registrationsLoading ? (
            <Spinner label="Loading registrations..." />
          ) : (
            <>
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Contact</th><th>Status</th><th>Registered</th><th></th></tr>
                </thead>
                <tbody>
                  {registrations.map((r) => (
                    <tr key={r.id}>
                      <td>{r.member_id ? `${r.first_name} ${r.last_name}` : r.guest_name}</td>
                      <td>{r.guest_email || r.guest_phone || '—'}</td>
                      <td>{r.status}</td>
                      <td>{r.registered_at}</td>
                      <td>
                        <button onClick={() => setStatus(r.id, 'Attended')}>Mark Attended</button>
                        <button onClick={() => setStatus(r.id, 'Cancelled')}>Cancel</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {registrations.length === 0 && <EmptyState message="No registrations yet." />}
            </>
          )}
        </div>
      )}
    </div>
  );
}
