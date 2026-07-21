import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import MemberLayout from './layouts/MemberLayout';
import ProtectedRoute from './components/ProtectedRoute';
import RouteProgress from './components/RouteProgress';
import PageLoader from './components/PageLoader';

import Home from './pages/public/Home';
import About from './pages/public/About';
import Events from './pages/public/Events';
import Sermons from './pages/public/Sermons';
import Contact from './pages/public/Contact';
import Donate from './pages/public/Donate';
import DonateCallback from './pages/public/DonateCallback';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import AdminLogin from './pages/public/AdminLogin';

import MemberDashboard from './pages/member/Dashboard';
import ApplyMembership from './pages/member/ApplyMembership';
import MemberProfile from './pages/member/Profile';
import MemberAttendance from './pages/member/Attendance';
import MemberGiving from './pages/member/Giving';
import MemberAnnouncements from './pages/member/Announcements';

import AdminDashboard from './pages/admin/Dashboard';
import AdminMembers from './pages/admin/Members';
import AdminEvents from './pages/admin/Events';
import AdminMinistries from './pages/admin/Ministries';
import AdminAttendance from './pages/admin/Attendance';
import AdminFinance from './pages/admin/Finance';
import AdminAnnouncements from './pages/admin/Announcements';
import AdminSermons from './pages/admin/Sermons';
import AdminGallery from './pages/admin/Gallery';
import AdminContacts from './pages/admin/Contacts';
import AdminUsers from './pages/admin/Users';
import AdminSettings from './pages/admin/Settings';
import { isStaffRole } from './utils/roles';

export default function App() {
  // The splash in index.html is plain HTML/CSS so it paints before the JS
  // bundle even loads; once React has actually mounted and painted a real
  // page, fade it out and drop it from the DOM.
  useEffect(() => {
    const loader = document.getElementById('initial-loader');
    if (!loader) return;
    loader.classList.add('is-hidden');
    const timer = setTimeout(() => loader.remove(), 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <RouteProgress />
      <PageLoader />
      <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/events" element={<Events />} />
        <Route path="/sermons" element={<Sermons />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/donate" element={<Donate />} />
        <Route path="/donate/callback" element={<DonateCallback />} />
      </Route>

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/admin" element={<AdminLogin />} />

      <Route element={<ProtectedRoute allow={(u) => u.role === 'member'} />}>
        <Route element={<MemberLayout />}>
          <Route path="/member/dashboard" element={<MemberDashboard />} />
          <Route path="/member/apply-membership" element={<ApplyMembership />} />
          <Route path="/member/profile" element={<MemberProfile />} />
          <Route path="/member/attendance" element={<MemberAttendance />} />
          <Route path="/member/giving" element={<MemberGiving />} />
          <Route path="/member/announcements" element={<MemberAnnouncements />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allow={(u) => isStaffRole(u.role)} />}>
        <Route element={<AdminLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/members" element={<AdminMembers />} />
          <Route path="/admin/events" element={<AdminEvents />} />
          <Route path="/admin/ministries" element={<AdminMinistries />} />
          <Route path="/admin/attendance" element={<AdminAttendance />} />
          <Route path="/admin/finance" element={<AdminFinance />} />
          <Route path="/admin/announcements" element={<AdminAnnouncements />} />
          <Route path="/admin/sermons" element={<AdminSermons />} />
          <Route path="/admin/gallery" element={<AdminGallery />} />
          <Route path="/admin/contacts" element={<AdminContacts />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/settings" element={<AdminSettings />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
