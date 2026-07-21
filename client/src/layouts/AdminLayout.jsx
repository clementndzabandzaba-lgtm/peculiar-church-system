import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import DashboardShell from '../components/DashboardShell';
import PendingApprovalsModal from '../components/PendingApprovalsModal';

const LINKS = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/members', label: 'Members' },
  { to: '/admin/events', label: 'Events' },
  { to: '/admin/ministries', label: 'Ministries' },
  { to: '/admin/attendance', label: 'Attendance' },
  { to: '/admin/finance', label: 'Finance' },
  { to: '/admin/announcements', label: 'Announcements' },
  { to: '/admin/sermons', label: 'Sermons' },
  { to: '/admin/gallery', label: 'Gallery' },
  { to: '/admin/contacts', label: 'Contact Messages' },
  { to: '/admin/users', label: 'User Management' },
  { to: '/admin/settings', label: 'Settings' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <>
      <PendingApprovalsModal />
      <DashboardShell
        wordmark="Admin Panel"
        links={LINKS}
        topbarContent={
          <>
            <span>Signed in as {user?.username} ({user?.role})</span>
            <button className="btn-ghost" onClick={handleLogout}>Logout</button>
          </>
        }
      />
    </>
  );
}
