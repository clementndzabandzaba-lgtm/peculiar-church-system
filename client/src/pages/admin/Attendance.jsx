import { useEffect, useState } from 'react';
import CrudPage from '../../components/CrudPage';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';

export default function Attendance() {
  const { token } = useAuth();
  const [memberOptions, setMemberOptions] = useState([]);
  const [eventOptions, setEventOptions] = useState([]);

  useEffect(() => {
    api.get('/members', token).then((m) => setMemberOptions(m.map((x) => ({ value: x.id, label: `${x.first_name} ${x.last_name}` })))).catch(() => {});
    api.get('/events', token).then((e) => setEventOptions(e.map((x) => ({ value: x.id, label: `${x.name} (${x.event_date})` })))).catch(() => {});
  }, [token]);

  return (
    <CrudPage
      title="Attendance"
      resourcePath="/attendance"
      columns={[
        { key: 'attendance_date', label: 'Date' },
        { key: 'member_id', label: 'Member ID' },
        { key: 'event_id', label: 'Event ID' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { key: 'member_id', label: 'Member', type: 'select', required: true, options: memberOptions },
        { key: 'event_id', label: 'Event', type: 'select', required: true, options: eventOptions },
        { key: 'attendance_date', label: 'Date', type: 'date', required: true },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [{ value: 'Present', label: 'Present' }, { value: 'Absent', label: 'Absent' }, { value: 'Late', label: 'Late' }],
        },
      ]}
    />
  );
}
