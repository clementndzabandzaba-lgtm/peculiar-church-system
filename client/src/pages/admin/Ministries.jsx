import { useEffect, useRef, useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import Spinner from '../../components/Spinner';
import EmptyState from '../../components/EmptyState';

export default function Ministries() {
  const { token } = useAuth();
  const [memberOptions, setMemberOptions] = useState([]);
  const [activeMinistry, setActiveMinistry] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [assignmentsLoading, setAssignmentsLoading] = useState(false);
  const [assignForm, setAssignForm] = useState({ role_in_ministry: 'Member', joined_at: '' });
  const [error, setError] = useState('');
  const activeMinistryIdRef = useRef(null);

  useEffect(() => {
    api
      .get('/members', token)
      .then((members) => setMemberOptions(members.map((m) => ({ value: m.id, label: `${m.first_name} ${m.last_name}` }))))
      .catch(() => {});
  }, [token]);

  async function loadAssignments(ministryId) {
    setAssignmentsLoading(true);
    try {
      const data = await api.get(`/ministries/${ministryId}/members`, token);
      if (activeMinistryIdRef.current !== ministryId) return; // a different ministry has been opened since
      setAssignments(data);
    } catch (err) {
      if (activeMinistryIdRef.current !== ministryId) return;
      setError(err.message);
    } finally {
      if (activeMinistryIdRef.current === ministryId) setAssignmentsLoading(false);
    }
  }

  function openMinistry(ministry) {
    activeMinistryIdRef.current = ministry.id;
    setActiveMinistry(ministry);
    loadAssignments(ministry.id);
  }

  async function addAssignment(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/ministries/${activeMinistry.id}/members`, assignForm, token);
      setAssignForm({ role_in_ministry: 'Member', joined_at: '' });
      loadAssignments(activeMinistry.id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeAssignment(memberId) {
    try {
      await api.del(`/ministries/${activeMinistry.id}/members/${memberId}`, token);
      loadAssignments(activeMinistry.id);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <CrudPage
        title="Ministries"
        resourcePath="/ministries"
        searchable
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'description', label: 'Description' },
        ]}
        formFields={[
          { key: 'name', label: 'Ministry Name', required: true },
          { key: 'description', label: 'Description', type: 'textarea' },
          { key: 'leader_id', label: 'Leader', type: 'select', options: memberOptions },
        ]}
        extraActions={(r) => <button onClick={() => openMinistry(r)}>Manage Members</button>}
      />

      {activeMinistry && (
        <div className="card" style={{ marginTop: '1rem' }}>
          <h2>Members of "{activeMinistry.name}"</h2>
          {error && <p className="error">{error}</p>}

          <form className="grid-form" onSubmit={addAssignment}>
            <label>Member
              <select
                required
                value={assignForm.member_id || ''}
                onChange={(e) => setAssignForm((p) => ({ ...p, member_id: e.target.value }))}
              >
                <option value="">-- select --</option>
                {memberOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
            <label>Role
              <select
                value={assignForm.role_in_ministry}
                onChange={(e) => setAssignForm((p) => ({ ...p, role_in_ministry: e.target.value }))}
              >
                <option value="Member">Member</option>
                <option value="Assistant Leader">Assistant Leader</option>
                <option value="Leader">Leader</option>
              </select>
            </label>
            <label>Joined Date
              <input
                required
                type="date"
                value={assignForm.joined_at}
                onChange={(e) => setAssignForm((p) => ({ ...p, joined_at: e.target.value }))}
              />
            </label>
            <button type="submit">Add to Ministry</button>
          </form>

          {assignmentsLoading ? (
            <Spinner label="Loading members..." />
          ) : (
            <>
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Role</th><th>Joined</th><th></th></tr>
                </thead>
                <tbody>
                  {assignments.map((a) => (
                    <tr key={a.id}>
                      <td>{a.first_name} {a.last_name}</td>
                      <td>{a.role_in_ministry}</td>
                      <td>{a.joined_at}</td>
                      <td><button onClick={() => removeAssignment(a.member_id)}>Remove</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {assignments.length === 0 && <EmptyState message="No members assigned yet." />}
            </>
          )}
        </div>
      )}
    </div>
  );
}
