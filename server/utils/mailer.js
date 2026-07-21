const nodemailer = require('nodemailer');

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    const err = new Error('Email sending is not configured.');
    err.code = 'MAIL_NOT_CONFIGURED';
    throw err;
  }
  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  return transporter;
}

async function sendDonationReceipt({ to, donorName, amount, purpose, reference, churchName }) {
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const mailer = getTransporter();
  await mailer.sendMail({
    from: `"${churchName || 'The Peculiar Church'}" <${from}>`,
    to,
    subject: 'Your Donation Receipt',
    text:
      `Dear ${donorName},\n\n` +
      `Thank you for your donation of R${Number(amount).toFixed(2)} (${purpose}) to ${churchName || 'The Peculiar Church'}.\n` +
      `Reference: ${reference}\n\n` +
      `Your payment has been confirmed successfully. We deeply appreciate your generosity.\n\n` +
      `God bless you.`,
    html:
      `<p>Dear ${donorName},</p>` +
      `<p>Thank you for your donation of <strong>R${Number(amount).toFixed(2)}</strong> (${purpose}) to ${churchName || 'The Peculiar Church'}.</p>` +
      `<p><strong>Reference:</strong> ${reference}</p>` +
      `<p>Your payment has been confirmed successfully. We deeply appreciate your generosity.</p>` +
      `<p>God bless you.</p>`,
  });
}

module.exports = { sendDonationReceipt };
