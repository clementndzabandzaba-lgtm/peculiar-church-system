import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { homeRouteForUser } from '../utils/roles';
import Spinner from './Spinner';

export default function ProtectedRoute({ allow }) {
  const { user, loading } = useAuth();

  if (loading) return <div className="page-loading"><Spinner /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allow && !allow(user)) return <Navigate to={homeRouteForUser(user)} replace />;

  return <Outlet />;
}
