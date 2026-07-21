import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { homeRouteForUser } from '../../utils/roles';
import { api, uploadPublicFile } from '../../api/client';
import Logo from '../../components/Logo';

const initialForm = {
  username: '', email: '', password: '', confirmPassword: '', photo: '',
};

export default function Register() {
  useDocumentTitle('Register');
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  if (user) return <Navigate to={homeRouteForUser(user)} replace />;

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handlePhotoSelect(fileList) {
    const file = fileList?.[0];
    if (!file) return;
    setUploadingPhoto(true);
    setError('');
    try {
      const url = await uploadPublicFile(file);
      update('photo', url);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!form.photo) {
      setError('A profile picture is required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/public/register', {
        username: form.username,
        email: form.email,
        password: form.password,
        photo: form.photo,
      });
      setSuccess('Registration received! Your account is pending review — an admin will approve it before you can log in. Once you can log in, you can apply for church membership from the member portal.');
      setForm(initialForm);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-login-screen">
      <div className="admin-login-card member-login-card register-card">
        <Logo useImage size={64} />
        <h1>Register</h1>
        <p className="admin-login-subtitle">Create your login account.</p>
        {success ? (
          <p className="hint" style={{ textAlign: 'center' }}>{success}</p>
        ) : (
          <form className="stack-form" onSubmit={submit}>
            <input required placeholder="Username" value={form.username} onChange={(e) => update('username', e.target.value)} />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            <input required type="password" placeholder="Password (min 8 characters)" value={form.password} onChange={(e) => update('password', e.target.value)} />
            <input required type="password" placeholder="Confirm Password" value={form.confirmPassword} onChange={(e) => update('confirmPassword', e.target.value)} />
            <label>
              Profile Picture (required for security)
              <input
                required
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
            <button type="submit" disabled={submitting || uploadingPhoto}>{submitting ? 'Submitting...' : 'Register'}</button>
          </form>
        )}
        {error && <p className="error">{error}</p>}
        <Link to="/login" className="admin-login-back">Already have an account? Log in</Link>
        <Link to="/" className="admin-login-back">&larr; Back to Home</Link>
      </div>
    </div>
  );
}
