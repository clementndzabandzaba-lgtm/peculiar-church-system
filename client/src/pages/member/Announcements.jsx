import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function MemberAnnouncements() {
  useDocumentTitle('Announcements');
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/portal/announcements', token).then(setRows).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <h1>Announcements</h1>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <Spinner label="Loading announcements..." />
      ) : (
        <>
          <ul className="card-list">
            {rows.map((a) => (
              <li key={a.id} className="card">
                <strong>{a.title}</strong>
                <p>{a.message}</p>
                <small>{a.publish_date} — {a.audience}</small>
              </li>
            ))}
          </ul>
          {rows.length === 0 && <EmptyState message="No announcements yet." />}
        </>
      )}
    </div>
  );
}
