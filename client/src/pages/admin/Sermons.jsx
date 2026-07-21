import CrudPage from '../../components/CrudPage';

export default function Sermons() {
  return (
    <CrudPage
      title="Sermons"
      resourcePath="/sermons"
      searchable
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'preacher', label: 'Preacher' },
        { key: 'sermon_date', label: 'Date' },
      ]}
      formFields={[
        { key: 'title', label: 'Title', required: true },
        { key: 'preacher', label: 'Preacher', required: true },
        { key: 'sermon_date', label: 'Date', type: 'date', required: true },
        { key: 'scripture', label: 'Scripture' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'audio_file', label: 'Audio File', type: 'file', accept: 'audio/*' },
        { key: 'video_file', label: 'Video File', type: 'file', accept: 'video/*' },
        { key: 'notes_file', label: 'Notes (PDF)', type: 'file', accept: 'application/pdf' },
      ]}
    />
  );
}
