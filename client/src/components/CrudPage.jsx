import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useConfirm } from '../context/ConfirmContext';
import { api, uploadFile } from '../api/client';
import Spinner from './Spinner';
import EmptyState from './EmptyState';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

/**
 * Generic list + create + delete page, reused across the admin resources
 * that all share the same shape (search, add form, table, delete button).
 */
export default function CrudPage({ title, resourcePath, columns, formFields, searchable, extraActions }) {
  useDocumentTitle(title);
  const { token } = useAuth();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploadingFields, setUploadingFields] = useState({});
  const loadRequestRef = useRef(0);

  async function load(q = '') {
    const requestId = ++loadRequestRef.current;
    setLoading(true);
    try {
      const query = q ? `?search=${encodeURIComponent(q)}` : '';
      const data = await api.get(`${resourcePath}${query}`, token);
      if (requestId !== loadRequestRef.current) return; // a newer search/list request has since started
      setRows(data);
    } catch (err) {
      if (requestId !== loadRequestRef.current) return;
      setError(err.message);
    } finally {
      if (requestId === loadRequestRef.current) setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resourcePath]);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleFileSelect(key, fileList) {
    const file = fileList?.[0];
    if (!file) return;
    setUploadingFields((prev) => ({ ...prev, [key]: true }));
    setError('');
    try {
      const url = await uploadFile(file, token);
      updateField(key, url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingFields((prev) => ({ ...prev, [key]: false }));
    }
  }

  async function create(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(resourcePath, form, token);
      setForm({});
      load(search);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!(await confirm('Delete this record? This action cannot be undone.'))) return;
    try {
      await api.del(`${resourcePath}/${id}`, token);
      load(search);
    } catch (err) {
      setError(err.message);
    }
  }

  const anyUploading = Object.values(uploadingFields).some(Boolean);

  return (
    <div>
      <h1>{title}</h1>
      {error && <p className="error">{error}</p>}

      {searchable && (
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            load(search);
          }}
        >
          <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <button type="submit">Search</button>
        </form>
      )}

      <form className="grid-form admin-form-card" onSubmit={create}>
        {formFields.map((f) => (
          <label key={f.key}>
            {f.label}
            {f.type === 'select' ? (
              <select
                required={f.required}
                value={form[f.key] ?? ''}
                onChange={(e) => updateField(f.key, e.target.value)}
              >
                <option value="">-- select --</option>
                {(f.options || []).map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            ) : f.type === 'textarea' ? (
              <textarea
                required={f.required}
                value={form[f.key] ?? ''}
                onChange={(e) => updateField(f.key, e.target.value)}
              />
            ) : f.type === 'file' ? (
              <>
                <input
                  type="file"
                  accept={f.accept}
                  onChange={(e) => {
                    handleFileSelect(f.key, e.target.files);
                    e.target.value = '';
                  }}
                />
                {uploadingFields[f.key] && <small>Uploading...</small>}
                {form[f.key] && !uploadingFields[f.key] && <small>Uploaded: {form[f.key].split('/').pop()}</small>}
              </>
            ) : (
              <input
                required={f.required}
                type={f.type || 'text'}
                value={form[f.key] ?? ''}
                onChange={(e) => updateField(f.key, e.target.value)}
              />
            )}
          </label>
        ))}
        <button type="submit" disabled={anyUploading}>Add</button>
      </form>

      {loading ? (
        <Spinner />
      ) : (
        <div className="table-card">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c.key}>{c.label}</th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {columns.map((c) => (
                    <td key={c.key}>{c.render ? c.render(r[c.key], r) : r[c.key]}</td>
                  ))}
                  <td>
                    {extraActions?.(r, { token, reload: () => load(search) })}
                    <button className="btn-danger" onClick={() => remove(r.id)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!loading && rows.length === 0 && <EmptyState message="No records yet." />}
    </div>
  );
}
