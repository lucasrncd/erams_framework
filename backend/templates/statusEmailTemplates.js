/**
 * Status Email Templates Registry
 * Centralizes all request lifecycle status email templates for ERAMS.
 * Built for Brevo SMTP dispatch via nodemailer.
 */

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatScheduleDate(dateVal) {
  if (!dateVal) return 'N/A';
  try {
    const d = new Date(dateVal);
    if (isNaN(d.getTime())) return String(dateVal);
    return d.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch {
    return String(dateVal);
  }
}

function renderRichStatusEmail({
  statusLabel,
  badgeBg,
  badgeColor,
  badgeBorder,
  subject,
  message,
  reminder = '',
  recipientName = 'Borrower',
  ticketId,
  requestType = 'equipment',
  purpose = '',
  startOfUse,
  endOfUse,
  itemsSummary = '',
}) {
  const isResource = String(requestType).toLowerCase() === 'resource';
  const typeLabel = isResource ? 'Learning Resource' : 'Equipment';
  const safeRecipient = escapeHtml(recipientName || 'Borrower');
  const safeTicketId = escapeHtml(ticketId ?? 'REF');
  const safeType = escapeHtml(typeLabel);
  const safePurpose = escapeHtml(purpose || 'Not specified');
  const safeItems = escapeHtml(itemsSummary);
  const formattedStart = formatScheduleDate(startOfUse);
  const formattedEnd = formatScheduleDate(endOfUse);
  const formattedSchedule = startOfUse && endOfUse
    ? `${formattedStart} to ${formattedEnd}`
    : formattedStart !== 'N/A' ? formattedStart : 'To be scheduled';
  const safeSchedule = escapeHtml(formattedSchedule);
  const itemsRowHtml = itemsSummary
    ? `<tr><td style="padding-top: 8px; width: 38%; font-size: 12px; font-weight: 600; color: #666666; vertical-align: top;">Requested Items:</td><td style="padding-top: 8px; font-size: 13px; color: #222222; vertical-align: top;">${safeItems}</td></tr>`
    : '';
  const reminderHtml = reminder
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f7f3f3; border: 1px solid #d3d3d3; border-radius: 10px; padding: 14px 16px; margin-bottom: 24px; border-collapse: separate;"><tr><td style="font-size: 12px; line-height: 1.5; color: #550000;"><strong>📌 Important Reminder:</strong> ${escapeHtml(reminder)}</td></tr></table>`
    : '';
  const safeMessage = escapeHtml(message);
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Request #${safeTicketId} — ${escapeHtml(statusLabel)}</title></head><body style="margin: 0; padding: 24px 0; background-color: #f7f3f3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #222222;"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;"><tr><td align="center"><table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #d3d3d3; border-radius: 16px; overflow: hidden;"><tr><td style="background-color: #550000; padding: 26px 30px; text-align: center;"><h1 style="margin: 0; color: #ffffff; font-size: 24px;">ERAMS</h1></td></tr><tr><td style="padding: 32px 30px;"><table role="presentation" width="100%" style="border-collapse: collapse; margin-bottom: 20px;"><tr><td><p style="margin: 0; font-size: 16px; font-weight: 600;">Hello ${safeRecipient},</p></td><td align="right"><span style="display: inline-block; background-color: ${badgeBg}; color: ${badgeColor}; border: 1px solid ${badgeBorder}; font-size: 11px; font-weight: 700; padding: 5px 14px; border-radius: 9999px; text-transform: uppercase;">● ${escapeHtml(statusLabel)}</span></td></tr></table><p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #444444;">${safeMessage}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f7f3f3; border: 1px solid #d3d3d3; border-radius: 12px; padding: 20px; margin-bottom: 24px; border-collapse: separate;"><tr><td colspan="2" style="padding-bottom: 12px; border-bottom: 1px solid #e5dede;"><strong style="color: #550000; font-size: 13px; text-transform: uppercase;">Request Summary</strong></td></tr><tr><td style="padding-top: 12px; width: 38%; font-size: 12px; font-weight: 600; color: #666666;">Ticket / Reference ID:</td><td style="padding-top: 12px; font-size: 13px; font-weight: 700;">#${safeTicketId}</td></tr><tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Current Status:</td><td style="padding-top: 8px; font-size: 13px; font-weight: 700; color: ${badgeColor};">${escapeHtml(statusLabel)}</td></tr><tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Request Type:</td><td style="padding-top: 8px; font-size: 13px;">${safeType}</td></tr><tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Purpose:</td><td style="padding-top: 8px; font-size: 13px;">${safePurpose}</td></tr>${itemsRowHtml}<tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Schedule:</td><td style="padding-top: 8px; font-size: 13px;">${safeSchedule}</td></tr></table>${reminderHtml}<p style="margin: 0; font-size: 13px; line-height: 1.5; color: #666666;">You can track the latest progress of your request in the ERAMS portal under <strong>My Requests</strong>.</p></td></tr><tr><td style="background-color: #fcfbfb; border-top: 1px solid #eeeeee; padding: 20px 30px; text-align: center;"><p style="margin: 0; font-size: 11px; color: #888888; line-height: 1.5;">Technological University of the Philippines — ERAMS<br>This is an automated system notification. Please do not reply directly.</p></td></tr></table></td></tr></table></body></html>`;
  const text = `${subject}\n\nHello ${recipientName || 'Borrower'},\n\n${message}\n\nREQUEST SUMMARY:\n- Ticket ID: #${ticketId}\n- Current Status: ${statusLabel}\n- Request Type: ${typeLabel}\n- Purpose: ${purpose || 'Not specified'}\n${itemsSummary ? `- Requested Items: ${itemsSummary}\n` : ''}- Schedule: ${formattedSchedule}${reminder ? `\n\nIMPORTANT REMINDER:\n${reminder}` : ''}\n\nYou can track your request anytime under My Requests in the ERAMS portal.\n\n---\nTechnological University of the Philippines — ERAMS\nThis is an automated system notification. Please do not reply directly.`;
  return { subject, html, text };
}

/**
 * Registry of status templates.
 * Templates cover every lifecycle status; dispatch triggers are controlled separately.
 */
export const STATUS_EMAIL_TEMPLATES = {
  pending: {
    statusLabel: 'Pending',
    badgeBg: '#fef3c7',
    badgeColor: '#92400e',
    badgeBorder: '#fcd34d',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} Submitted — Status: Pending`,
    render: ({
      recipientName = 'Borrower',
      ticketId,
      requestType = 'equipment',
      purpose = '',
      startOfUse,
      endOfUse,
      itemsSummary = '',
    }) => {
      const isResource = String(requestType).toLowerCase() === 'resource';
      const typeLabel = isResource ? 'Learning Resource' : 'Equipment';
      const credentialRequirement = isResource
        ? 'Certificate of Registration (COR) and TUP ID'
        : 'valid TUP ID';

      const safeRecipient = escapeHtml(recipientName || 'Borrower');
      const safeTicketId = escapeHtml(ticketId ?? 'REF');
      const safeType = escapeHtml(typeLabel);
      const safePurpose = escapeHtml(purpose || 'Not specified');
      const safeItems = escapeHtml(itemsSummary);

      const formattedStart = formatScheduleDate(startOfUse);
      const formattedEnd = formatScheduleDate(endOfUse);
      const formattedSchedule =
        startOfUse && endOfUse
          ? `${formattedStart} to ${formattedEnd}`
          : formattedStart !== 'N/A'
          ? formattedStart
          : 'To be scheduled';
      const safeSchedule = escapeHtml(formattedSchedule);

      const itemsRowHtml = itemsSummary
        ? `<tr>
            <td style="padding-top: 8px; width: 38%; font-size: 12px; font-weight: 600; color: #666666; vertical-align: top;">Requested Items:</td>
            <td style="padding-top: 8px; font-size: 13px; color: #222222; vertical-align: top;">${safeItems}</td>
          </tr>`
        : '';

      const subject = `[ERAMS] Request #${ticketId} Submitted — Status: Pending`;

      const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Request #${safeTicketId} Submitted</title>
</head>
<body style="margin: 0; padding: 24px 0; background-color: #f7f3f3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #222222; -webkit-font-smoothing: antialiased;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;">
    <tr>
      <td align="center">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #d3d3d3; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);">
          <!-- Maroon Branding Header -->
          <tr>
            <td style="background-color: #550000; padding: 26px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 700; letter-spacing: 0.5px;">ERAMS</h1>
            </td>
          </tr>
          <!-- Main Content Body -->
          <tr>
            <td style="padding: 32px 30px;">
              <!-- Greeting & Status Badge -->
              <table role="presentation" width="100%" style="border-collapse: collapse; margin-bottom: 20px;">
                <tr>
                  <td valign="middle">
                    <p style="margin: 0; font-size: 16px; font-weight: 600; color: #222222;">
                      Hello ${safeRecipient},
                    </p>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; background-color: #fef3c7; color: #92400e; border: 1px solid #fcd34d; font-size: 11px; font-weight: 700; padding: 5px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.5px;">
                      ● PENDING
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Explanation -->
              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #444444;">
                Your ${safeType.toLowerCase()} request (<strong>Ticket #${safeTicketId}</strong>) has been <strong>successfully submitted</strong> and is currently <strong>Pending</strong> review by the department administrator/custodian. You will receive another notification once your request has been reviewed and approved for claiming.
              </p>

              <!-- Structured Request Summary Card -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f7f3f3; border: 1px solid #d3d3d3; border-radius: 12px; padding: 20px; margin-bottom: 24px; border-collapse: separate;">
                <tr>
                  <td colspan="2" style="padding-bottom: 12px; border-bottom: 1px solid #e5dede;">
                    <strong style="color: #550000; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;">Request Summary</strong>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 12px; width: 38%; font-size: 12px; font-weight: 600; color: #666666;">Ticket / Reference ID:</td>
                  <td style="padding-top: 12px; font-size: 13px; font-weight: 700; color: #222222;">#${safeTicketId}</td>
                </tr>
                <tr>
                  <td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Current Status:</td>
                  <td style="padding-top: 8px; font-size: 13px; font-weight: 700; color: #92400e;">Pending</td>
                </tr>
                <tr>
                  <td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Request Type:</td>
                  <td style="padding-top: 8px; font-size: 13px; color: #222222;">${safeType}</td>
                </tr>
                <tr>
                  <td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Purpose:</td>
                  <td style="padding-top: 8px; font-size: 13px; color: #222222;">${safePurpose}</td>
                </tr>
                ${itemsRowHtml}
                <tr>
                  <td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Schedule:</td>
                  <td style="padding-top: 8px; font-size: 13px; color: #222222;">${safeSchedule}</td>
                </tr>
              </table>

              <!-- Credential Reminder Box -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #fffbeb; border: 1px solid #fef08a; border-radius: 10px; padding: 14px 16px; margin-bottom: 24px; border-collapse: separate;">
                <tr>
                  <td style="font-size: 12px; line-height: 1.5; color: #78350f;">
                    <strong>📌 Important Reminder:</strong> Once approved, please remember to bring your <strong>${credentialRequirement}</strong> to the counter prior to item release. Credential surrender is strictly required.
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #666666;">
                You can track the live progress of your request at any time on the ERAMS portal under <strong>My Requests</strong>.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background-color: #fcfbfb; border-top: 1px solid #eeeeee; padding: 20px 30px; text-align: center;">
              <p style="margin: 0; font-size: 11px; color: #888888; line-height: 1.5;">
                Technological University of the Philippines — ERAMS<br>
                This is an automated system notification. Please do not reply directly to this email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

      const text = `[ERAMS] Request #${ticketId} Submitted — Status: Pending

Hello ${recipientName || 'Borrower'},

Your ${typeLabel.toLowerCase()} request (Ticket #${ticketId}) has been successfully submitted and is currently Pending review by the department administrator/custodian.

REQUEST SUMMARY:
- Ticket ID: #${ticketId}
- Current Status: Pending
- Request Type: ${typeLabel}
- Purpose: ${purpose || 'Not specified'}
${itemsSummary ? `- Requested Items: ${itemsSummary}\n` : ''}- Schedule: ${formattedSchedule}

IMPORTANT REMINDER:
Once approved, please remember to bring your ${credentialRequirement} to the counter prior to item release.

You can track your request anytime under My Requests in the ERAMS portal.

---
Technological University of the Philippines — ERAMS
This is an automated system notification. Please do not reply directly.`;

      return { subject, html, text };
    },
  },

  // Placeholders for future lifecycle status templates
  ready_to_claim: {
    statusLabel: 'Ready to Claim',
    badgeBg: '#dbeafe',
    badgeColor: '#1e40af',
    badgeBorder: '#93c5fd',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} Approved — Ready to Claim`,
    render: ({
      recipientName = 'Borrower',
      ticketId,
      requestType = 'equipment',
      purpose = '',
      startOfUse,
      endOfUse,
      itemsSummary = '',
    }) => {
      const subject = `[ERAMS] Request #${ticketId} Approved — Ready to Claim`;
      const isResource = String(requestType).toLowerCase() === 'resource';
      const typeLabel = isResource ? 'Learning Resource' : 'Equipment';
      const credentialRequirement = isResource ? 'Certificate of Registration (COR) and TUP ID' : 'valid TUP ID';
      const safeRecipient = escapeHtml(recipientName || 'Borrower');
      const safeTicketId = escapeHtml(ticketId ?? 'REF');
      const safeType = escapeHtml(typeLabel);
      const safePurpose = escapeHtml(purpose || 'Not specified');
      const safeItems = escapeHtml(itemsSummary);
      const formattedStart = formatScheduleDate(startOfUse);
      const formattedEnd = formatScheduleDate(endOfUse);
      const formattedSchedule = startOfUse && endOfUse
        ? `${formattedStart} to ${formattedEnd}`
        : formattedStart !== 'N/A' ? formattedStart : 'To be scheduled';
      const safeSchedule = escapeHtml(formattedSchedule);
      const itemsRowHtml = itemsSummary
        ? `<tr>
            <td style="padding-top: 8px; width: 38%; font-size: 12px; font-weight: 600; color: #666666; vertical-align: top;">Requested Items:</td>
            <td style="padding-top: 8px; font-size: 13px; color: #222222; vertical-align: top;">${safeItems}</td>
          </tr>`
        : '';

      const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Request #${safeTicketId} Ready to Claim</title></head>
<body style="margin: 0; padding: 24px 0; background-color: #f7f3f3; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #222222;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse: collapse;"><tr><td align="center">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border: 1px solid #d3d3d3; border-radius: 16px; overflow: hidden;">
      <tr><td style="background-color: #550000; padding: 26px 30px; text-align: center;"><h1 style="margin: 0; color: #ffffff; font-size: 24px;">ERAMS</h1></td></tr>
      <tr><td style="padding: 32px 30px;">
        <table role="presentation" width="100%" style="border-collapse: collapse; margin-bottom: 20px;"><tr>
          <td><p style="margin: 0; font-size: 16px; font-weight: 600;">Hello ${safeRecipient},</p></td>
          <td align="right"><span style="display: inline-block; background-color: #dbeafe; color: #1e40af; border: 1px solid #93c5fd; font-size: 11px; font-weight: 700; padding: 5px 14px; border-radius: 9999px; text-transform: uppercase;">● READY TO CLAIM</span></td>
        </tr></table>
        <p style="margin: 0 0 20px; font-size: 14px; line-height: 1.6; color: #444444;">Your ${safeType.toLowerCase()} request (<strong>Ticket #${safeTicketId}</strong>) has been approved and is now <strong>Ready to Claim</strong>. Please bring your required credentials to the counter.</p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #f7f3f3; border: 1px solid #d3d3d3; border-radius: 12px; padding: 20px; margin-bottom: 24px; border-collapse: separate;">
          <tr><td colspan="2" style="padding-bottom: 12px; border-bottom: 1px solid #e5dede;"><strong style="color: #550000; font-size: 13px; text-transform: uppercase;">Request Summary</strong></td></tr>
          <tr><td style="padding-top: 12px; width: 38%; font-size: 12px; font-weight: 600; color: #666666;">Ticket / Reference ID:</td><td style="padding-top: 12px; font-size: 13px; font-weight: 700;">#${safeTicketId}</td></tr>
          <tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Current Status:</td><td style="padding-top: 8px; font-size: 13px; font-weight: 700; color: #1e40af;">Ready to Claim</td></tr>
          <tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Request Type:</td><td style="padding-top: 8px; font-size: 13px;">${safeType}</td></tr>
          <tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Purpose:</td><td style="padding-top: 8px; font-size: 13px;">${safePurpose}</td></tr>
          ${itemsRowHtml}
          <tr><td style="padding-top: 8px; font-size: 12px; font-weight: 600; color: #666666;">Schedule:</td><td style="padding-top: 8px; font-size: 13px;">${safeSchedule}</td></tr>
        </table>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border: 1px solid #bfdbfe; border-radius: 10px; padding: 14px 16px; margin-bottom: 24px; border-collapse: separate;"><tr><td style="font-size: 12px; line-height: 1.5; color: #1e3a8a;"><strong>📌 Claiming Reminder:</strong> Please present your <strong>${escapeHtml(credentialRequirement)}</strong> at the counter before the item is released.</td></tr></table>
        <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #666666;">You can track the latest progress of your request in the ERAMS portal under <strong>My Requests</strong>.</p>
      </td></tr>
      <tr><td style="background-color: #fcfbfb; border-top: 1px solid #eeeeee; padding: 20px 30px; text-align: center;"><p style="margin: 0; font-size: 11px; color: #888888; line-height: 1.5;">Technological University of the Philippines — ERAMS<br>This is an automated system notification. Please do not reply directly.</p></td></tr>
    </table>
  </td></tr></table>
</body></html>`;

      const text = `[ERAMS] Request #${ticketId} Approved — Ready to Claim\n\nHello ${recipientName || 'Borrower'},\n\nYour ${typeLabel.toLowerCase()} request (Ticket #${ticketId}) has been approved and is now Ready to Claim.\n\nREQUEST SUMMARY:\n- Ticket ID: #${ticketId}\n- Current Status: Ready to Claim\n- Request Type: ${typeLabel}\n- Purpose: ${purpose || 'Not specified'}\n${itemsSummary ? `- Requested Items: ${itemsSummary}\n` : ''}- Schedule: ${formattedSchedule}\n\nCLAIMING REMINDER:\nPlease present your ${credentialRequirement} at the counter before the item is released.\n\nYou can track your request anytime under My Requests in the ERAMS portal.\n\n---\nTechnological University of the Philippines — ERAMS\nThis is an automated system notification. Please do not reply directly.`;

      return { subject, html, text };
    },
  },

  borrowed: {
    statusLabel: 'Borrowed',
    badgeBg: '#e0e7ff',
    badgeColor: '#3730a3',
    badgeBorder: '#c7d2fe',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} — Items Released (Borrowed)`,
    render: (params) => renderRichStatusEmail({ ...params, statusLabel: 'Borrowed', badgeBg: '#e0e7ff', badgeColor: '#3730a3', badgeBorder: '#c7d2fe', subject: `[ERAMS] Request #${params.ticketId} — Items Released (Borrowed)`, message: `Your requested items for ticket #${params.ticketId} have been released and are now marked as Borrowed. Please return them on or before your scheduled end of use.`, reminder: 'Keep the equipment or resource safe and return it by the scheduled end time.' }),
  },

  return_pending: {
    statusLabel: 'Return Pending',
    badgeBg: '#fef3c7',
    badgeColor: '#92400e',
    badgeBorder: '#fcd34d',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} — Return Submitted`,
    render: (params) => renderRichStatusEmail({
      ...params,
      statusLabel: 'Return Pending',
      badgeBg: '#fef3c7',
      badgeColor: '#92400e',
      badgeBorder: '#fcd34d',
      subject: `[ERAMS] Request #${params.ticketId} — Return Submitted`,
      message: `Your return request for ticket #${params.ticketId} has been submitted and is waiting for administrator confirmation. Your return time has been recorded by ERAMS.`,
      reminder: 'Keep the item safe until an administrator confirms the return. You can track the request under My Requests.',
    }),
  },

  returned: {
    statusLabel: 'Returned',
    badgeBg: '#dcfce7',
    badgeColor: '#166534',
    badgeBorder: '#86efac',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} — Returned Successfully`,
    render: (params) => renderRichStatusEmail({ ...params, statusLabel: 'Returned', badgeBg: '#dcfce7', badgeColor: '#166534', badgeBorder: '#86efac', subject: `[ERAMS] Request #${params.ticketId} — Returned Successfully`, message: `Your items for request #${params.ticketId} have been successfully returned and recorded by ERAMS.`, reminder: 'Your request is complete. Keep this email for your records.' }),
  },

  rejected: {
    statusLabel: 'Rejected',
    badgeBg: '#fee2e2',
    badgeColor: '#991b1b',
    badgeBorder: '#fca5a5',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} — Request Declined`,
    render: (params) => renderRichStatusEmail({ ...params, statusLabel: 'Rejected', badgeBg: '#fee2e2', badgeColor: '#991b1b', badgeBorder: '#fca5a5', subject: `[ERAMS] Request #${params.ticketId} — Request Declined`, message: `Your request #${params.ticketId} could not be approved. Please check the ERAMS portal for the administrator's remarks.`, reminder: 'If you need clarification, contact the department administrator or custodian.' }),
  },

  cancelled: {
    statusLabel: 'Cancelled',
    badgeBg: '#f3f4f6',
    badgeColor: '#374151',
    badgeBorder: '#d1d5db',
    subject: (ticketId) => `[ERAMS] Request #${ticketId} — Request Cancelled`,
    render: (params) => renderRichStatusEmail({ ...params, statusLabel: 'Cancelled', badgeBg: '#f3f4f6', badgeColor: '#374151', badgeBorder: '#d1d5db', subject: `[ERAMS] Request #${params.ticketId} — Request Cancelled`, message: `Your request #${params.ticketId} has been cancelled. No item will be released under this request.`, reminder: 'If this cancellation was unexpected, contact the department administrator or custodian.' }),
  },
};

/**
 * Builds email subject, html, and text based on status.
 */
export function buildStatusEmail({
  status = 'pending',
  recipientName = 'Borrower',
  ticketId,
  requestType = 'equipment',
  purpose = '',
  startOfUse,
  endOfUse,
  itemsSummary = '',
}) {
  const normalizedKey = String(status || 'pending').toLowerCase().trim();
  const templateConfig =
    STATUS_EMAIL_TEMPLATES[normalizedKey] || STATUS_EMAIL_TEMPLATES.pending;

  return templateConfig.render({
    recipientName,
    ticketId,
    requestType,
    purpose,
    startOfUse,
    endOfUse,
    itemsSummary,
  });
}

export default {
  STATUS_EMAIL_TEMPLATES,
  buildStatusEmail,
  formatScheduleDate,
};
