import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api, assetUrl, uploadFile } from '../../api/client';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

const initialForm = {
  first_name: '', last_name: '', gender: '', email: '', phone: '', baptism_status: '', transfer_letter: '',
};

export default function ApplyMembership() {
  useDocumentTitle('Apply for Membership');
  const { token } = useAuth();
  const [status, setStatusData] = useState(null); // { linked, member }
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingLetter, setUploadingLetter] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/portal/membership', token), api.get('/auth/me', token)])
      .then(([membership, me]) => {
        setStatusData(membership);
        if (!membership.linked) {
          setForm((prev) => ({ ...prev, email: me.email || '' }));
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleLetterSelect(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    setUploadingLetter(true);
    setError('');
    try {
      const url = await uploadFile(file, token);
      update('transfer_letter', url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingLetter(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.transfer_letter) {
      setError('Please upload your transfer letter.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/portal/membership/apply', form, token);
      const membership = await api.get('/portal/membership', token);
      setStatusData(membership);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <Spinner />;

  if (status?.linked) {
    const m = status.member;
    return (
      <div>
        <h1>Membership Application</h1>
        <div className="tile-grid">
          <div className="tile">
            <div className="tile-value" style={{ fontSize: '1.2rem' }}>{m.member_code}</div>
            <div className="tile-label">Member Code</div>
          </div>
          <div className="tile">
            <span className={`status-pill ${m.membership_status === 'Active' ? 'is-active' : 'is-warning'}`}>
              {m.membership_status}
            </span>
            <div className="tile-label">Membership Status</div>
          </div>
          <div className="tile">
            <div className="tile-value" style={{ fontSize: '1.2rem' }}>{m.baptism_status}</div>
            <div className="tile-label">Baptism Status</div>
          </div>
        </div>
        <div className="form-card">
          <p style={{ margin: 0 }}>
            {m.membership_status === 'Pending'
              ? 'Your membership application is pending review by an admin.'
              : 'Your church membership is active.'}
          </p>
          {m.transfer_letter && (
            <p style={{ marginBottom: 0 }}>
              <a href={assetUrl(m.transfer_letter)} target="_blank" rel="noreferrer">View submitted transfer letter</a>
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1>Apply for Membership</h1>
      <p>You have a login account, but you're not yet a registered church member. Fill this in to apply.</p>
      {error && <p className="error">{error}</p>}
      <form className="stack-form form-card" onSubmit={submit}>
        <div className="grid-form" style={{ margin: 0 }}>
          <input required placeholder="First Name" value={form.first_name} onChange={(e) => update('first_name', e.target.value)} />
          <input required placeholder="Last Name" value={form.last_name} onChange={(e) => update('last_name', e.target.value)} />
        </div>
        <select required value={form.gender} onChange={(e) => update('gender', e.target.value)}>
          <option value="">-- Gender --</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
        </select>
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} />
        <input placeholder="Phone (optional)" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
        <select required value={form.baptism_status} onChange={(e) => update('baptism_status', e.target.value)}>
          <option value="">-- Baptism Status --</option>
          <option value="Baptized">Baptized</option>
          <option value="Not Baptized">Not Baptized</option>
        </select>
        <label>
          Transfer Letter from Previous Church (required)
          <input
            required
            type="file"
            accept=".pdf,image/*"
            onChange={(e) => {
              handleLetterSelect(e.target.files);
              e.target.value = '';
            }}
          />
          {uploadingLetter && <small>Uploading...</small>}
          {form.transfer_letter && !uploadingLetter && <small>Uploaded ✓</small>}
        </label>
        <button type="submit" disabled={submitting || uploadingLetter}>{submitting ? 'Submitting...' : 'Submit Application'}</button>
      </form>
    </div>
  );
}
