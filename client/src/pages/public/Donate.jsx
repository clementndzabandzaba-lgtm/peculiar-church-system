import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client';
import PageBanner from '../../components/PageBanner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

const PURPOSES = ['Tithe', 'Offering', 'Donation', 'Special Contribution'];

const initialForm = {
  donor_name: '', donor_email: '', donor_phone: '', amount: '', purpose: 'Donation',
};

export default function Donate() {
  useDocumentTitle('Give Online');
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    api.get('/public/settings').then(setSettings).catch(() => {});
  }, []);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api.post('/public/donations/start', {
        donor_name: form.donor_name,
        donor_email: form.donor_email,
        donor_phone: form.donor_phone,
        amount: form.amount,
        purpose: form.purpose,
      });

      if (!window.PaystackPop) {
        setError('The payment popup failed to load. Please refresh the page and try again.');
        setSubmitting(false);
        return;
      }

      const popup = new window.PaystackPop();
      popup.newTransaction({
        key: data.public_key,
        email: data.email,
        amount: Math.round(data.amount * 100), // Paystack expects the amount in the smallest currency unit (cents)
        currency: 'ZAR',
        ref: data.reference,
        onSuccess: () => navigate(`/donate/callback?reference=${data.reference}`),
        onCancel: () => setSubmitting(false),
      });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageBanner title="Give Online" subtitle="Sow into the work of the Kingdom, wherever you are." image={HERO_IMAGES.donate} />
      <div className="page">
        <div className="contact-info-grid">
          <div className="contact-info-card">
            <h3>Why We Give</h3>
            <p>Your giving sustains our ministries, outreach, and the day-to-day work of the church. Every gift, large or small, makes a difference.</p>
          </div>
          <div className="contact-info-card">
            <h3>Secure &amp; Convenient</h3>
            <p>Donations are processed securely by Paystack. You can give by card, bank transfer, or mobile money in a few taps.</p>
          </div>
          <div className="contact-info-card">
            <h3>Prefer In Person?</h3>
            {settings?.church_address ? <p>{settings.church_address}</p> : <p>Visit us during any of our services.</p>}
            {settings?.church_phone &&
              settings.church_phone.split('\n').filter(Boolean).map((phone, i) => <p key={i}>Tel: {phone}</p>)}
          </div>
        </div>

        <div className="contact-form-wrap">
          <div className="form-card">
            <h2 style={{ textAlign: 'center', marginTop: 0 }}>Make a Donation</h2>
            <form className="stack-form" onSubmit={submit} style={{ margin: 0 }}>
              <input required placeholder="Full Name" value={form.donor_name} onChange={(e) => update('donor_name', e.target.value)} />
              <input required type="email" placeholder="Email" value={form.donor_email} onChange={(e) => update('donor_email', e.target.value)} />
              <input placeholder="Phone (optional)" value={form.donor_phone} onChange={(e) => update('donor_phone', e.target.value)} />
              <select required value={form.purpose} onChange={(e) => update('purpose', e.target.value)}>
                {PURPOSES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
              <input required type="number" min="1" step="0.01" placeholder="Amount (ZAR)" value={form.amount} onChange={(e) => update('amount', e.target.value)} />
              <button type="submit" disabled={submitting}>{submitting ? 'Opening secure payment...' : 'Give Now'}</button>
            </form>
            {error && <p className="error" style={{ textAlign: 'center' }}>{error}</p>}
          </div>
        </div>
      </div>
    </>
  );
}
