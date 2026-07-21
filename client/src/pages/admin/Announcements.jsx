import CrudPage from '../../components/CrudPage';

export default function Announcements() {
  return (
    <CrudPage
      title="Announcements"
      resourcePath="/announcements"
      searchable
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'audience', label: 'Audience' },
        { key: 'publish_date', label: 'Publish Date' },
        { key: 'status', label: 'Status' },
      ]}
      formFields={[
        { key: 'title', label: 'Title', required: true },
        { key: 'message', label: 'Message', type: 'textarea', required: true },
        {
          key: 'audience',
          label: 'Audience',
          type: 'select',
          options: [{ value: 'Public', label: 'Public' }, { value: 'Members', label: 'Members' }, { value: 'Ministry', label: 'Ministry' }],
        },
        { key: 'publish_date', label: 'Publish Date', type: 'date', required: true },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [{ value: 'Draft', label: 'Draft' }, { value: 'Scheduled', label: 'Scheduled' }, { value: 'Published', label: 'Published' }],
        },
      ]}
    />
  );
}
