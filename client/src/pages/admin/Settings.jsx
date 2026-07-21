import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function Settings() {
  useDocumentTitle('Settings');
  const { token } = useAuth();
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/settings', token).then(setSettings).catch((err) => setError(err.message));
  }, [token]);

  function update(key, value) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function save(e) {
    e.preventDefault();
    setStatus('');
    try {
      const updated = await api.put('/settings', settings, token);
      setSettings(updated);
      setStatus('Settings saved.');
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!settings) return <Spinner />;

  return (
    <div>
      <h1>Settings</h1>
      <form className="stack-form" onSubmit={save}>
        <label>Church Name
          <input value={settings.church_name || ''} onChange={(e) => update('church_name', e.target.value)} />
        </label>
        <label>Address
          <input value={settings.church_address || ''} onChange={(e) => update('church_address', e.target.value)} />
        </label>
        <label>Phone Number(s) (one per line)
          <textarea
            rows={2}
            value={settings.church_phone || ''}
            onChange={(e) => update('church_phone', e.target.value)}
          />
        </label>
        <label>Email
          <input value={settings.church_email || ''} onChange={(e) => update('church_email', e.target.value)} />
        </label>
        <label>Service Times (one per line)
          <textarea
            rows={4}
            value={settings.service_times || ''}
            onChange={(e) => update('service_times', e.target.value)}
          />
        </label>
        <button type="submit">Save Settings</button>
      </form>
      {status && <p className="hint">{status}</p>}
    </div>
  );
}
