import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { buildStatusEmail } from '../templates/statusEmailTemplates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure backend/.env is loaded whether executed from workspace root or backend directory
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

let transporter = null;

/**
 * Returns a pooled Brevo SMTP nodemailer transporter singleton.
 */
export function getBrevoTransporter() {
  const user = process.env.BREVO_SMTP_USER;
  const pass = process.env.BREVO_SMTP_KEY;

  if (!user || !pass) {
    return null;
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      pool: true,
      host: 'smtp-relay.brevo.com',
      port: 587,
      secure: false, // TLS upgrade via STARTTLS on port 587
      auth: {
        user,
        pass,
      },
    });
  }

  return transporter;
}

/**
 * Renders and dispatches a request status notification email via Brevo SMTP.
 * Handles failures gracefully to avoid disrupting the primary request flow.
 *
 * @param {Object} params
 * @param {string} params.toEmail
 * @param {string} [params.status='pending']
 * @param {string} [params.recipientName='Borrower']
 * @param {number|string} params.ticketId
 * @param {'equipment'|'resource'} [params.requestType='equipment']
 * @param {string} [params.purpose='']
 * @param {string} [params.startOfUse]
 * @param {string} [params.endOfUse]
 * @param {string} [params.itemsSummary='']
 * @returns {Promise<{ success: boolean, messageId?: string, error?: string }>}
 */
export async function sendRequestStatusEmail({
  toEmail,
  status = 'pending',
  recipientName = 'Borrower',
  ticketId,
  requestType = 'equipment',
  purpose = '',
  startOfUse,
  endOfUse,
  itemsSummary = '',
}) {
  try {
    const rawToEmail = (toEmail || '').trim();
    if (!rawToEmail || !rawToEmail.includes('@')) {
      console.warn(
        `[EmailService] Invalid or missing recipient email: "${toEmail}". Status email dispatch skipped.`
      );
      return { success: false, error: 'Invalid recipient email' };
    }

    const smtpUser = process.env.BREVO_SMTP_USER;
    const smtpKey = process.env.BREVO_SMTP_KEY;
    const senderEmail = process.env.BREVO_SENDER_EMAIL || smtpUser;

    if (!smtpUser || !smtpKey) {
      console.warn(
        '[EmailService] Missing BREVO_SMTP_USER or BREVO_SMTP_KEY environment variables. Status email dispatch skipped.'
      );
      return { success: false, error: 'Brevo SMTP credentials not configured' };
    }

    const transport = getBrevoTransporter();
    if (!transport) {
      console.error('[EmailService] Failed to initialize Brevo SMTP transporter.');
      return { success: false, error: 'Transporter initialization failed' };
    }

    const { subject, html, text } = buildStatusEmail({
      status,
      recipientName,
      ticketId,
      requestType,
      purpose,
      startOfUse,
      endOfUse,
      itemsSummary,
    });

    const mailOptions = {
      from: `"ERAMS Portal" <${senderEmail}>`,
      to: rawToEmail,
      subject,
      html,
      text,
    };

    const info = await transport.sendMail(mailOptions);
    console.log(
      `[EmailService] Request #${ticketId} status notification ('${status}') successfully dispatched via Brevo SMTP to ${rawToEmail}. MessageId: ${info.messageId}`
    );
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(
      `[EmailService] Failed to send status email for Request #${ticketId} to ${toEmail}:`,
      error.message
    );
    return { success: false, error: error.message };
  }
}

export default {
  getBrevoTransporter,
  sendRequestStatusEmail,
};
