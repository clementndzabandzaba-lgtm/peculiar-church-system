import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function Profile() {
  useDocumentTitle('My Profile');
  const { token } = useAuth();
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    api.get('/portal/profile', token).then(setProfile).catch((err) => setError(err.message));
  }, [token]);

  function update(field, value) {
    setProfile((prev) => ({ ...prev, [field]: value }));
  }

  async function save(e) {
    e.preventDefault();
    setStatus('');
    try {
      const updated = await api.put(
        '/portal/profile',
        {
          phone: profile.phone,
          email: profile.email,
          address: profile.address,
          emergency_contact_name: profile.emergency_contact_name,
          emergency_contact_phone: profile.emergency_contact_phone,
        },
        token
      );
      setProfile(updated);
      setStatus('Profile updated.');
    } catch (err) {
      setStatus(err.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!profile) return <Spinner />;

  return (
    <div>
      <h1>My Profile</h1>
      <div className="tile-grid">
        <div className="tile">
          <div className="tile-value" style={{ fontSize: '1.2rem' }}>{profile.member_code}</div>
          <div className="tile-label">Member Code</div>
        </div>
        <div className="tile">
          <div className="tile-value" style={{ fontSize: '1.2rem' }}>{profile.first_name} {profile.last_name}</div>
          <div className="tile-label">Name</div>
        </div>
        <div className="tile">
          <span className={`status-pill ${profile.membership_status === 'Active' ? 'is-active' : 'is-inactive'}`}>
            {profile.membership_status}
          </span>
          <div className="tile-label">Membership Status</div>
        </div>
      </div>
      <form className="stack-form form-card" onSubmit={save}>
        <label>Phone
          <input value={profile.phone || ''} onChange={(e) => update('phone', e.target.value)} />
        </label>
        <label>Email
          <input value={profile.email || ''} onChange={(e) => update('email', e.target.value)} />
        </label>
        <label>Address
          <input value={profile.address || ''} onChange={(e) => update('address', e.target.value)} />
        </label>
        <label>Emergency Contact Name
          <input value={profile.emergency_contact_name || ''} onChange={(e) => update('emergency_contact_name', e.target.value)} />
        </label>
        <label>Emergency Contact Phone
          <input value={profile.emergency_contact_phone || ''} onChange={(e) => update('emergency_contact_phone', e.target.value)} />
        </label>
        <button type="submit">Save Changes</button>
      </form>
      {status && <p className="hint">{status}</p>}
    </div>
  );
}
