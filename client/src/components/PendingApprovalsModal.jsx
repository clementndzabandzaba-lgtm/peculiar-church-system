import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';

/**
 * Greets an admin/staff user, once per admin-panel session, with anything
 * awaiting their approval: pending login accounts (super_admin only, since
 * only they can act on /api/users) and pending membership applications.
 */
export default function PendingApprovalsModal() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    api.get('/dashboard/pending-approvals', token).then(setData).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pendingUsers = data?.pendingUsers || [];
  const pendingMembers = data?.pendingMembers || [];
  const total = pendingUsers.length + pendingMembers.length;

  if (dismissed || total === 0) return null;

  return (
    <div className="confirm-modal-backdrop" onClick={() => setDismissed(true)}>
      <div
        className="confirm-modal-card pending-approvals-modal"
        onClick={(e) => e.stopPropagation()}
        role="alertdialog"
        aria-modal="true"
      >
        <p className="confirm-modal-message">
          {total} {total === 1 ? 'item is' : 'items are'} waiting for your approval.
        </p>

        {pendingUsers.length > 0 && (
          <div className="pending-approvals-group">
            <h3>Pending Accounts ({pendingUsers.length})</h3>
            <ul className="pending-approvals-list">
              {pendingUsers.map((u) => (
                <li key={u.id}>
                  <span>{u.username} &middot; {u.email}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {pendingMembers.length > 0 && (
          <div className="pending-approvals-group">
            <h3>Pending Memberships ({pendingMembers.length})</h3>
            <ul className="pending-approvals-list">
              {pendingMembers.map((m) => (
                <li key={m.id}>
                  <span>{m.first_name} {m.last_name} &middot; {m.member_code}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="confirm-modal-actions">
          {pendingUsers.length > 0 && (
            <Link to="/admin/users" className="btn-ghost" onClick={() => setDismissed(true)}>Review Users</Link>
          )}
          {pendingMembers.length > 0 && (
            <Link to="/admin/members" className="btn-ghost" onClick={() => setDismissed(true)}>Review Members</Link>
          )}
          <button type="button" onClick={() => setDismissed(true)} autoFocus>Dismiss</button>
        </div>
      </div>
    </div>
  );
}
