import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import PageBanner from '../../components/PageBanner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

export default function Contact() {
  useDocumentTitle('Contact Us');
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [status, setStatus] = useState('');
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.get('/public/settings').then(setSettings).catch(() => {});
  }, []);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setStatus('');
    try {
      await api.post('/public/contact', form);
      setStatus('Message sent — thank you! We will get back to you soon.');
      setForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setStatus(err.message);
    }
  }

  return (
    <>
      <PageBanner title="Contact Us" subtitle="We'd love to hear from you." image={HERO_IMAGES.contact} />
      <div className="page">
      <div className="contact-info-grid">
        {settings?.church_address && (
          <div className="contact-info-card">
            <h3>Physical Address</h3>
            <p>{settings.church_address}</p>
          </div>
        )}
        {(settings?.church_phone || settings?.church_email) && (
          <div className="contact-info-card">
            <h3>Get In Touch</h3>
            {settings.church_phone &&
              settings.church_phone.split('\n').filter(Boolean).map((phone, i) => <p key={i}>Tel: {phone}</p>)}
            {settings.church_email && <p>Email: {settings.church_email}</p>}
          </div>
        )}
        <div className="contact-info-card">
          <h3>Service Times</h3>
          {settings?.service_times ? (
            settings.service_times.split('\n').filter(Boolean).map((line, i) => <p key={i}>{line}</p>)
          ) : (
            <p>Sunday services</p>
          )}
        </div>
      </div>
      <div className="contact-form-wrap">
        <div className="form-card">
          <h2 style={{ textAlign: 'center', marginTop: 0 }}>Send Us a Message</h2>
          <form className="stack-form" onSubmit={submit} style={{ margin: 0 }}>
            <input required placeholder="Name" value={form.name} onChange={(e) => update('name', e.target.value)} />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => update('email', e.target.value)} />
            <input placeholder="Phone" value={form.phone} onChange={(e) => update('phone', e.target.value)} />
            <input placeholder="Subject" value={form.subject} onChange={(e) => update('subject', e.target.value)} />
            <textarea required placeholder="Message" rows={5} value={form.message} onChange={(e) => update('message', e.target.value)} />
            <button type="submit">Send Message</button>
          </form>
          {status && <p className="hint" style={{ textAlign: 'center' }}>{status}</p>}
        </div>
      </div>
      </div>
    </>
  );
}
