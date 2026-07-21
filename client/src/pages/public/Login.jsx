import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { homeRouteForUser } from '../../utils/roles';
import Logo from '../../components/Logo';

export default function Login() {
  useDocumentTitle('Member Login');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (user) return <Navigate to={homeRouteForUser(user)} replace />;

  async function submit(e) {
    e.preventDefault();
    setError('');
    try {
      const loggedInUser = await login(username, password);
      navigate(homeRouteForUser(loggedInUser));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="admin-login-screen">
      <div className="admin-login-card member-login-card">
        <Logo useImage size={64} />
        <h1>Member Login</h1>
        <p className="admin-login-subtitle">Sign in to access your member portal.</p>
        <form className="stack-form" onSubmit={submit}>
          <input required placeholder="Username or email" value={username} onChange={(e) => setUsername(e.target.value)} />
          <input required type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit">Log In</button>
        </form>
        {error && <p className="error">{error}</p>}
        <Link to="/register" className="admin-login-back">Don't have an account? Register</Link>
        <Link to="/" className="admin-login-back">&larr; Back to Home</Link>
      </div>
    </div>
  );
}
