import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import { api } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

const INCOME_CATEGORIES = ['Tithe', 'Offering', 'Donation', 'Special Contribution'];
const EXPENSE_CATEGORIES = ['Utilities', 'Salaries', 'Maintenance', 'Outreach', 'Events', 'Equipment', 'Other'];
const METHODS = ['Cash', 'Bank Transfer', 'Mobile Money', 'Cheque', 'Card', 'Other'];

export default function Finance() {
  useDocumentTitle('Finance');
  const { token } = useAuth();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ type: 'Income', category: 'Tithe', payment_method: 'Cash' });

  async function load() {
    try {
      const [txns, sum] = await Promise.all([api.get('/finance', token), api.get('/finance/summary', token)]);
      setRows(txns);
      setSummary(sum);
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

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function create(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/finance', { ...form, amount: Number(form.amount) }, token);
      setForm({ type: 'Income', category: 'Tithe', payment_method: 'Cash' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!(await confirm('Delete this transaction? This action cannot be undone.'))) return;
    try {
      await api.del(`/finance/${id}`, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const categories = form.type === 'Income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <div>
      <h1>Finance</h1>
      {error && <p className="error">{error}</p>}

      {loading && <Spinner label="Loading finance data..." />}
      {summary && (
        <div className="tile-grid">
          {summary.totals.map((t) => (
            <div className="tile" key={t.type}>
              <div className="tile-value">{t.total.toFixed(2)}</div>
              <div className="tile-label">Total {t.type}</div>
            </div>
          ))}
        </div>
      )}

      <form className="grid-form admin-form-card" onSubmit={create}>
        <label>Type
          <select value={form.type} onChange={(e) => update('type', e.target.value)}>
            <option value="Income">Income</option>
            <option value="Expense">Expense</option>
          </select>
        </label>
        <label>Category
          <select value={form.category} onChange={(e) => update('category', e.target.value)}>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>Amount
          <input required type="number" step="0.01" min="0.01" value={form.amount || ''} onChange={(e) => update('amount', e.target.value)} />
        </label>
        <label>Payment Method
          <select value={form.payment_method} onChange={(e) => update('payment_method', e.target.value)}>
            {METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
        </label>
        <label>Date
          <input required type="date" value={form.transaction_date || ''} onChange={(e) => update('transaction_date', e.target.value)} />
        </label>
        <label>Description
          <input value={form.description || ''} onChange={(e) => update('description', e.target.value)} />
        </label>
        <button type="submit">Add Transaction</button>
      </form>

      {!loading && (
        <>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr><th>Code</th><th>Type</th><th>Category</th><th>Amount</th><th>Date</th><th>Method</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.transaction_code}</td>
                    <td><span className={`status-pill ${r.type === 'Income' ? 'is-active' : 'is-inactive'}`}>{r.type}</span></td>
                    <td>{r.category}</td>
                    <td>{r.amount.toFixed(2)}</td>
                    <td>{r.transaction_date}</td>
                    <td>{r.payment_method}</td>
                    <td><button className="btn-danger" onClick={() => remove(r.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState message="No transactions yet." />}
        </>
      )}
    </div>
  );
}
