export const STAFF_ROLES = ['super_admin', 'pastor', 'secretary', 'treasurer', 'ministry_leader'];

export function isStaffRole(role) {
  return STAFF_ROLES.includes(role);
}

export function homeRouteForUser(user) {
  if (!user) return '/login';
  if (isStaffRole(user.role)) return '/admin/dashboard';
  if (user.role === 'member') return '/member/dashboard';
  return '/login';
}
