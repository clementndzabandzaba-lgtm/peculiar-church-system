import CrudPage from '../../components/CrudPage';
import { api, assetUrl } from '../../api/client';

export default function Members() {
  return (
    <CrudPage
      title="Members"
      resourcePath="/members"
      searchable
      columns={[
        {
          key: 'photo',
          label: 'Photo',
          render: (v) => (v ? <img src={assetUrl(v)} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} /> : '—'),
        },
        { key: 'member_code', label: 'Code' },
        { key: 'first_name', label: 'First Name' },
        { key: 'last_name', label: 'Last Name' },
        { key: 'gender', label: 'Gender' },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email' },
        { key: 'baptism_status', label: 'Baptism' },
        {
          key: 'transfer_letter',
          label: 'Transfer Letter',
          render: (v) => (v ? <a href={assetUrl(v)} target="_blank" rel="noreferrer">View</a> : '—'),
        },
        { key: 'membership_status', label: 'Status' },
      ]}
      extraActions={(r, { token, reload }) =>
        r.membership_status === 'Pending' && (
          <button
            className="btn-ghost"
            onClick={async () => {
              await api.put(`/members/${r.id}`, { membership_status: 'Active' }, token);
              reload();
            }}
          >
            Approve
          </button>
        )
      }
      formFields={[
        { key: 'member_code', label: 'Member Code', required: true },
        { key: 'first_name', label: 'First Name', required: true },
        { key: 'last_name', label: 'Last Name', required: true },
        {
          key: 'gender',
          label: 'Gender',
          type: 'select',
          required: true,
          options: [{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }],
        },
        { key: 'phone', label: 'Phone' },
        { key: 'email', label: 'Email', type: 'email' },
        { key: 'join_date', label: 'Join Date', type: 'date' },
        {
          key: 'membership_status',
          label: 'Membership Status',
          type: 'select',
          options: [
            { value: 'Pending', label: 'Pending' },
            { value: 'Active', label: 'Active' },
            { value: 'Inactive', label: 'Inactive' },
          ],
        },
        {
          key: 'baptism_status',
          label: 'Baptism Status',
          type: 'select',
          options: [{ value: 'Baptized', label: 'Baptized' }, { value: 'Not Baptized', label: 'Not Baptized' }],
        },
        { key: 'photo', label: 'Photo', type: 'file', accept: 'image/*' },
        { key: 'transfer_letter', label: 'Transfer Letter', type: 'file', accept: '.pdf,image/*' },
      ]}
    />
  );
}
