import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function MemberDashboard() {
  useDocumentTitle('My Dashboard');
  const { token } = useAuth();
  const [membership, setMembership] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/portal/membership', token).then(setMembership).catch((err) => setError(err.message));
  }, [token]);

  if (error) return <p className="error">{error}</p>;

  if (membership && !membership.linked) {
    return (
      <div>
        <h1>Welcome</h1>
        <div className="form-card">
          <p>You're logged in, but you haven't applied for church membership yet.</p>
          <Link to="/member/apply-membership" className="btn-solid">Apply for Membership</Link>
        </div>
      </div>
    );
  }

  const profile = membership?.member;

  return (
    <div>
      <h1>Welcome{profile ? `, ${profile.first_name}` : ''}</h1>
      <div className="form-card">
        <p style={{ margin: 0 }}>Use the menu to view your profile, attendance history, giving record, and announcements.</p>
      </div>
    </div>
  );
}
