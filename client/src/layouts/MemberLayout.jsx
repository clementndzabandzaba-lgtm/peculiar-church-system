import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardShell from '../components/DashboardShell';

const LINKS = [
  { to: '/member/dashboard', label: 'Dashboard' },
  { to: '/member/apply-membership', label: 'Membership Application' },
  { to: '/member/profile', label: 'My Profile' },
  { to: '/member/attendance', label: 'My Attendance' },
  { to: '/member/giving', label: 'My Giving' },
  { to: '/member/announcements', label: 'Announcements' },
];

export default function MemberLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <DashboardShell
      wordmark="Member Portal"
      links={LINKS}
      topbarContent={
        <>
          <span>Signed in as {user?.username}</span>
          <button className="btn-ghost" onClick={handleLogout}>Logout</button>
        </>
      }
    />
  );
}
