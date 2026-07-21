const PAYSTACK_BASE = 'https://api.paystack.co';

function getSecretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) {
    const err = new Error('Paystack secret key is not configured.');
    err.code = 'GATEWAY_NOT_CONFIGURED';
    throw err;
  }
  return key;
}

async function verifyTransaction(reference) {
  const secretKey = getSecretKey();
  const response = await fetch(`${PAYSTACK_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secretKey}` },
  });
  const data = await response.json();
  if (!response.ok || !data.status) {
    const err = new Error(data.message || 'Failed to verify payment.');
    err.code = 'PAYSTACK_ERROR';
    throw err;
  }
  return data.data; // { status: 'success' | 'failed' | ..., amount, ... }
}

module.exports = { verifyTransaction };
