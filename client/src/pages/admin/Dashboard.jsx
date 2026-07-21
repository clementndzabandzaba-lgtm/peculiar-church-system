import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

export default function AdminDashboard() {
  useDocumentTitle('Admin Dashboard');
  const { token } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/dashboard/stats', token).then(setStats).catch((err) => setError(err.message));
  }, [token]);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <Spinner />;

  const tiles = [
    ['Active Members', stats.totalMembers],
    ['New Members This Month', stats.newMembersThisMonth],
    ['Upcoming Events', stats.upcomingEvents],
    ["Today's Attendance", stats.todayAttendance],
    ['Ministries', stats.totalMinistries],
    ['Total Income', stats.totalIncome.toFixed(2)],
    ['Total Expenses', stats.totalExpenses.toFixed(2)],
  ];

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="tile-grid">
        {tiles.map(([label, value]) => (
          <div className="tile" key={label}>
            <div className="tile-value">{value}</div>
            <div className="tile-label">{label}</div>
          </div>
        ))}
      </div>

      <h2>Recent Announcements</h2>
      <ul className="card-list">
        {stats.recentAnnouncements.map((a) => (
          <li className="card" key={a.id}><strong>{a.title}</strong><p>{a.message}</p></li>
        ))}
        {stats.recentAnnouncements.length === 0 && <p>None yet.</p>}
      </ul>

      <h2>Recent Members</h2>
      <ul className="card-list">
        {stats.recentMembers.map((m) => (
          <li className="card" key={m.id}>{m.first_name} {m.last_name}</li>
        ))}
        {stats.recentMembers.length === 0 && <p>None yet.</p>}
      </ul>
    </div>
  );
}
