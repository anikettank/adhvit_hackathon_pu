/**
 * Reusable, HTML-escaped email templates for FoodBridge transactional emails.
 * Covers registration, donation confirmation, food pickup, and general notifications.
 */

export type EmailEventType =
  | 'registration_welcome'
  | 'listing_created'
  | 'donation_confirmed'
  | 'reservation_confirmed'
  | 'volunteer_assigned'
  | 'pickup_confirmed'
  | 'delivery_confirmed'
  | 'account_notice';

function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapLayout(title: string, badge: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" /></head>
<body style="margin:0;padding:24px;background-color:#D8E1E3;font-family:Inter,Arial,sans-serif;color:#202923;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #d5dfe1;">
    <tr>
      <td style="background:#29505B;padding:24px 28px;color:#ffffff;">
        <div style="font-size:12px;letter-spacing:1.2px;text-transform:uppercase;color:#D8E1E3;font-weight:700;">FoodBridge • ${escapeHtml(badge)}</div>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:700;">${escapeHtml(title)}</h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;font-size:15px;line-height:1.6;color:#202923;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:18px 28px;background:#F7F9FA;border-top:1px solid #e6ecee;font-size:12px;color:#5a6b6e;">
        Good Food. Right Place. Zero Waste. — Sent securely by FoodBridge.
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function detailRows(data: Record<string, string | number>): string {
  const entries = Object.entries(data).filter(([, v]) => v !== undefined && v !== '');
  if (entries.length === 0) return '';
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="margin:16px 0;background:#F7F9FA;border-radius:10px;border:1px solid #e6ecee;">
    ${entries
      .map(
        ([k, v]) => `<tr>
          <td style="font-size:13px;color:#5a6b6e;text-transform:capitalize;border-bottom:1px solid #edf2f3;">${escapeHtml(k.replace(/_/g, ' '))}</td>
          <td style="font-size:13px;font-weight:600;color:#202923;text-align:right;border-bottom:1px solid #edf2f3;">${escapeHtml(v)}</td>
        </tr>`
      )
      .join('')}
  </table>`;
}

export function renderEmailTemplate(
  event: EmailEventType,
  subject: string,
  data: Record<string, string | number>
): { subject: string; html: string; text: string } {
  const name = escapeHtml(data.name || data.partner || data.ngoName || 'FoodBridge Partner');
  const rows = detailRows(data);

  switch (event) {
    case 'registration_welcome':
      return {
        subject: subject || 'Welcome to FoodBridge',
        html: wrapLayout(
          'Welcome to FoodBridge',
          'Registration',
          `<p>Hello <strong>${name}</strong>,</p>
           <p>Your FoodBridge account has been registered. Together, we connect surplus edible food with nearby communities.</p>
           ${rows}
           <p style="margin-top:16px;">You can now sign in to your dashboard to start donating, reserving, or delivering food.</p>`
        ),
        text: `Welcome to FoodBridge, ${data.name || 'Partner'}! Your account is ready.`,
      };

    case 'listing_created':
    case 'donation_confirmed':
    case 'reservation_confirmed':
      return {
        subject: subject || 'FoodBridge Donation Update',
        html: wrapLayout(
          event === 'reservation_confirmed' ? 'Reservation Confirmed' : 'Donation Listing Confirmed',
          'Donation',
          `<p>Hello <strong>${name}</strong>,</p>
           <p>Your food donation activity has been recorded on FoodBridge.</p>
           ${rows}
           <p style="margin-top:16px;">Please ensure food safety and packaging guidelines are followed until handover.</p>`
        ),
        text: `${subject || 'FoodBridge Donation Update'} — ${JSON.stringify(data)}`,
      };

    case 'volunteer_assigned':
    case 'pickup_confirmed':
    case 'delivery_confirmed':
      return {
        subject: subject || 'FoodBridge Pickup & Delivery Update',
        html: wrapLayout(
          event === 'delivery_confirmed'
            ? 'Food Delivery Completed'
            : event === 'pickup_confirmed'
              ? 'Pickup Verified'
              : 'Volunteer Assigned for Pickup',
          'Logistics',
          `<p>Hello <strong>${name}</strong>,</p>
           <p>Here is the latest update on your scheduled food pickup and redistribution.</p>
           ${rows}
           <p style="margin-top:16px;">Open your FoodBridge dashboard for QR verification and live route details.</p>`
        ),
        text: `${subject || 'FoodBridge Pickup Update'} — ${JSON.stringify(data)}`,
      };

    case 'account_notice':
    default:
      return {
        subject: subject || 'FoodBridge Notification',
        html: wrapLayout(
          subject || 'Platform Notification',
          'Notification',
          `<p>Hello <strong>${name}</strong>,</p>
           <p>${escapeHtml(data.message || 'You have a new notification on FoodBridge.')}</p>
           ${rows}`
        ),
        text: `${subject || 'FoodBridge Notification'} — ${data.message || ''}`,
      };
  }
}
