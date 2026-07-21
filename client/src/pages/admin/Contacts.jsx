import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import { api } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function Contacts() {
  useDocumentTitle('Contact Messages');
  const { token } = useAuth();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function load() {
    try {
      setRows(await api.get('/contacts', token));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function setStatus(id, status) {
    try {
      await api.put(`/contacts/${id}/status`, { status }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!(await confirm('Delete this message? This action cannot be undone.'))) return;
    try {
      await api.del(`/contacts/${id}`, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>Contact Messages</h1>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <Spinner label="Loading messages..." />
      ) : (
        <>
          <ul className="card-list">
            {rows.map((c) => (
              <li className="card" key={c.id}>
                <strong>{c.subject || '(no subject)'}</strong> <span className="tag">{c.status}</span>
                <div>{c.name} — {c.email} {c.phone && `— ${c.phone}`}</div>
                <p>{c.message}</p>
                <small>{c.received_at}</small>
                <div className="inline-form">
                  <button className="btn-ghost" onClick={() => setStatus(c.id, 'Read')}>Mark Read</button>
                  <button className="btn-ghost" onClick={() => setStatus(c.id, 'Replied')}>Mark Replied</button>
                  <button className="btn-danger" onClick={() => remove(c.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          {rows.length === 0 && <EmptyState message="No messages yet." />}
        </>
      )}
    </div>
  );
}
