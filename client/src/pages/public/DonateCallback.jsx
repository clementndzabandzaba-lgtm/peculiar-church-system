import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../../api/client';
import PageBanner from '../../components/PageBanner';
import Spinner from '../../components/Spinner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { HERO_IMAGES } from '../../constants/heroImages';

export default function DonateCallback() {
  useDocumentTitle('Donation Status');
  const [searchParams] = useSearchParams();
  const reference = searchParams.get('reference') || searchParams.get('trxref');
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!reference) {
      setError('No donation reference was provided.');
      setStatus('error');
      return;
    }
    api
      .get(`/public/donations/verify/${reference}`)
      .then((data) => {
        setResult(data);
        setStatus('done');
      })
      .catch((err) => {
        setError(err.message);
        setStatus('error');
      });
  }, [reference]);

  return (
    <>
      <PageBanner title="Donation Status" subtitle="Thank you for your generosity." image={HERO_IMAGES.donate} />
      <div className="page">
        <div className="contact-form-wrap">
          <div className="form-card" style={{ textAlign: 'center' }}>
            {status === null && <Spinner label="Confirming your donation..." />}

            {status === 'done' && result?.status === 'Success' && (
              <>
                <h2 style={{ marginTop: 0, color: 'var(--accent)' }}>Thank You!</h2>
                <p>Your donation of <strong>R{Number(result.amount).toFixed(2)}</strong> towards <strong>{result.purpose}</strong> was received successfully.</p>
                <p className="hint">God bless you for your generosity.</p>
              </>
            )}

            {status === 'done' && result?.status === 'Failed' && (
              <>
                <h2 style={{ marginTop: 0 }} className="error">Payment Not Successful</h2>
                <p>We could not confirm this payment. No amount was received. Please try again.</p>
              </>
            )}

            {status === 'done' && result?.status === 'Pending' && (
              <>
                <h2 style={{ marginTop: 0 }}>Payment Pending</h2>
                <p>Your payment is still being processed. Please check back shortly.</p>
              </>
            )}

            {status === 'error' && (
              <>
                <h2 style={{ marginTop: 0 }} className="error">Something Went Wrong</h2>
                <p className="error">{error}</p>
              </>
            )}

            <Link to="/donate" className="admin-login-back">&larr; Back to Give Online</Link>
          </div>
        </div>
      </div>
    </>
  );
}
