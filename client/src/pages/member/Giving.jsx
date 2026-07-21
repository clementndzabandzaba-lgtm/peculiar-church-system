import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function Giving() {
  useDocumentTitle('My Giving');
  const { token } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/portal/giving', token).then(setRows).catch((err) => setError(err.message)).finally(() => setLoading(false));
  }, [token]);

  const total = rows.reduce((sum, r) => sum + r.amount, 0);

  return (
    <div>
      <h1>My Giving</h1>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <Spinner label="Loading giving history..." />
      ) : (
        <>
          <div className="tile-grid">
            <div className="tile">
              <div className="tile-value">{total.toFixed(2)}</div>
              <div className="tile-label">Total Recorded</div>
            </div>
          </div>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr><th>Date</th><th>Category</th><th>Amount</th><th>Method</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.transaction_date}</td>
                    <td>{r.category}</td>
                    <td>{r.amount.toFixed(2)}</td>
                    <td>{r.payment_method}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState message="No giving records yet." />}
        </>
      )}
    </div>
  );
}
