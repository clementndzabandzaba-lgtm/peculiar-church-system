import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useConfirm } from '../../context/ConfirmContext';
import { api, assetUrl, uploadFile } from '../../api/client';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

const ROLES = ['super_admin', 'pastor', 'secretary', 'treasurer', 'ministry_leader', 'member'];

export default function Users() {
  useDocumentTitle('User Management');
  const { token } = useAuth();
  const confirm = useConfirm();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ role: 'member' });
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  async function load() {
    try {
      setRows(await api.get('/users', token));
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

  async function handlePhotoSelect(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    try {
      const url = await uploadFile(file, token);
      update('photo', url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function create(e) {
    e.preventDefault();
    setError('');
    if (!form.photo) {
      setError('A profile picture is required.');
      return;
    }
    try {
      await api.post('/users', form, token);
      setForm({ role: 'member' });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  function isPending(user) {
    return user.status === 'Inactive' && !user.approved_at;
  }

  async function toggleStatus(user) {
    try {
      await api.put(`/users/${user.id}/status`, { status: user.status === 'Active' ? 'Inactive' : 'Active' }, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function resetPassword(user) {
    const newPassword = window.prompt(`New password for ${user.username} (min 8 characters):`);
    if (!newPassword) return;
    try {
      await api.put(`/users/${user.id}/reset-password`, { newPassword }, token);
      alert('Password reset.');
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    if (!(await confirm('Delete this user account? This action cannot be undone.'))) return;
    try {
      await api.del(`/users/${id}`, token);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>User Management</h1>
      {error && <p className="error">{error}</p>}

      <form className="grid-form admin-form-card" onSubmit={create}>
        <label>Username
          <input required value={form.username || ''} onChange={(e) => update('username', e.target.value)} />
        </label>
        <label>Email
          <input required type="email" value={form.email || ''} onChange={(e) => update('email', e.target.value)} />
        </label>
        <label>Password
          <input required type="password" value={form.password || ''} onChange={(e) => update('password', e.target.value)} />
        </label>
        <label>Role
          <select value={form.role} onChange={(e) => update('role', e.target.value)}>
            {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label>Linked Member ID (optional)
          <input value={form.member_id || ''} onChange={(e) => update('member_id', e.target.value)} />
        </label>
        <label>Profile Picture (required)
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              handlePhotoSelect(e.target.files);
              e.target.value = '';
            }}
          />
          {uploadingPhoto && <small>Uploading...</small>}
          {form.photo && !uploadingPhoto && <small>Uploaded ✓</small>}
        </label>
        <button type="submit" disabled={uploadingPhoto}>Create User</button>
      </form>

      {loading ? (
        <Spinner label="Loading users..." />
      ) : (
        <>
          <div className="table-card">
            <table className="data-table">
              <thead>
                <tr><th>Photo</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th>Linked Member</th><th></th></tr>
              </thead>
              <tbody>
                {rows.map((u) => {
                  const pending = isPending(u);
                  return (
                    <tr key={u.id}>
                      <td>{u.photo ? <img src={assetUrl(u.photo)} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} /> : '—'}</td>
                      <td>{u.username}</td>
                      <td>{u.email}</td>
                      <td>{u.role}</td>
                      <td>
                        <span className={`status-pill ${u.status === 'Active' ? 'is-active' : pending ? 'is-warning' : 'is-inactive'}`}>
                          {pending ? 'Pending' : u.status}
                        </span>
                      </td>
                      <td>{u.first_name ? `${u.first_name} ${u.last_name}` : '—'}</td>
                      <td>
                        <button className="btn-ghost" onClick={() => toggleStatus(u)}>
                          {u.status === 'Active' ? 'Deactivate' : pending ? 'Approve' : 'Activate'}
                        </button>
                        <button className="btn-ghost" onClick={() => resetPassword(u)}>Reset Password</button>
                        <button className="btn-danger" onClick={() => remove(u.id)}>Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {rows.length === 0 && <EmptyState message="No users yet." />}
        </>
      )}
    </div>
  );
}
