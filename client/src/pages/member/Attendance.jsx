import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function MemberAttendance() {
  useDocumentTitle('My Attendance');
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/portal/attendance', token).then(setRows).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [token]);

  return (
    <div>
      <h1>My Attendance</h1>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <Spinner label="Loading attendance..." />
      ) : (
        <>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr><th>Date</th><th>Event</th><th>Status</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.attendance_date}</td>
                    <td>{r.event_name}</td>
                    <td>
                      <span className={`status-pill ${r.status === 'Present' ? 'is-active' : r.status === 'Absent' ? 'is-inactive' : 'is-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState message="No attendance records yet." />}
        </>
      )}
    </div>
  );
}
