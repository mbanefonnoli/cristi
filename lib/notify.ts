import 'server-only';

import { Resend } from 'resend';

import { site, telHref, waHref } from '@/config/site';
import type { LeadInput } from './leadSchema';
import type { Locale } from '@/i18n/routing';

/**
 * Notifications for a saved lead.
 *
 * Every function here is best-effort and never throws: the lead is already in
 * the database by the time these run, and a Resend or Twilio outage must not
 * turn a captured lead into an error page for the customer.
 */

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('[notify] RESEND_API_KEY is not set');
    return null;
  }
  return new Resend(key);
}

const demoForLabels: Record<string, string> = {
  home: 'Home',
  office: 'Office or business',
  online: 'Online',
};

const contactPrefLabels: Record<string, string> = {
  phone: 'Phone call',
  sms: 'SMS',
  whatsapp: 'WhatsApp',
  email: 'Email',
};

/** Internal alert to Cristi. Always in English, so one format to scan. */
export async function sendLeadAlertEmail(lead: LeadInput, leadId: string) {
  const resend = getResend();
  const to = process.env.ALERT_EMAIL_TO;
  const from = process.env.EMAIL_FROM;
  if (!resend || !to || !from) {
    console.error('[notify] alert email not configured');
    return;
  }

  const productList =
    lead.products.length > 0 ? lead.products.join(', ') : 'not specified';

  const rows: [string, string][] = [
    ['Name', lead.fullName],
    ['Phone', lead.phone],
    ['Email', lead.email],
    ['Products', productList],
    ['Demo for', demoForLabels[lead.demoFor] ?? lead.demoFor],
    ['Preferred contact', contactPrefLabels[lead.contactPref] ?? lead.contactPref],
    ['Preferred times', lead.preferredTimes || '—'],
    ['Message', lead.message || '—'],
    ['Wants monthly payment info', lead.wantsMonthlyInfo ? 'Yes' : 'No'],
    ['Language', lead.locale],
    ['Source page', lead.sourcePage || '—'],
    ['UTM', Object.keys(lead.utm).length ? JSON.stringify(lead.utm) : '—'],
    ['Lead ID', leadId],
  ];

  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;color:#1f1f1f">
      <h1 style="font-size:18px;margin:0 0 16px">New demo request</h1>
      <table style="border-collapse:collapse">
        ${rows
          .map(
            ([label, value]) => `
          <tr>
            <th align="left" style="padding:6px 16px 6px 0;vertical-align:top;color:#45413b;font-weight:600">${escapeHtml(label)}</th>
            <td style="padding:6px 0;vertical-align:top;white-space:pre-line">${escapeHtml(value)}</td>
          </tr>`,
          )
          .join('')}
      </table>
      <p style="margin:20px 0 0">
        <a href="tel:${escapeHtml(lead.phone)}" style="display:inline-block;background:#2f5d50;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none">Call ${escapeHtml(lead.fullName)}</a>
        &nbsp;
        <a href="https://wa.me/${escapeHtml(lead.phone.replace(/[^0-9]/g, ''))}" style="display:inline-block;border:1px solid #2f5d50;color:#2f5d50;padding:10px 16px;border-radius:8px;text-decoration:none">WhatsApp</a>
      </p>
    </div>
  `;

  const subject = `New demo request — ${lead.fullName} — ${productList}`;

  try {
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: lead.email,
      subject,
      html,
    });
    if (error) console.error('[notify] alert email failed', error);
  } catch (error) {
    console.error('[notify] alert email threw', error);
  }
}

const customerCopy: Record<Locale, { subject: string; heading: string; body: string[]; signoff: string }> = {
  en: {
    subject: 'Your demo request — Harmonized Home',
    heading: 'Thank you for your request',
    body: [
      'I have your demo request and I will get back to you to agree a time that suits you.',
      'The demo is free, takes about an hour, and there is no obligation to buy anything.',
      'If anything is urgent, call me directly.',
    ],
    signoff: 'Cristi — independent Enagic distributor, Constanța',
  },
  ro: {
    subject: 'Solicitarea dumneavoastră de demonstrație — Harmonized Home',
    heading: 'Vă mulțumesc pentru solicitare',
    body: [
      'Am primit solicitarea dumneavoastră de demonstrație și vă voi contacta pentru a stabili o oră care vă convine.',
      'Demonstrația este gratuită, durează aproximativ o oră și nu vă obligă la nimic.',
      'Dacă este ceva urgent, sunați-mă direct.',
    ],
    signoff: 'Cristi — distribuitor independent Enagic, Constanța',
  },
};

/** Confirmation to the customer, in the language they used on the site. */
export async function sendCustomerConfirmationEmail(lead: LeadInput) {
  const resend = getResend();
  const from = process.env.EMAIL_FROM;
  if (!resend || !from) {
    console.error('[notify] confirmation email not configured');
    return;
  }

  const copy = customerCopy[lead.locale as Locale] ?? customerCopy.en;

  const html = `
    <div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#1f1f1f">
      <h1 style="font-size:18px;margin:0 0 16px">${escapeHtml(copy.heading)}</h1>
      ${copy.body.map((line) => `<p style="margin:0 0 12px">${escapeHtml(line)}</p>`).join('')}
      <p style="margin:0 0 12px">
        <a href="${telHref}" style="color:#2f5d50">${escapeHtml(site.phoneDisplay)}</a>
        &nbsp;·&nbsp;
        <a href="${waHref()}" style="color:#2f5d50">WhatsApp</a>
      </p>
      <p style="margin:24px 0 0;color:#45413b">${escapeHtml(copy.signoff)}</p>
      <p style="margin:16px 0 0;font-size:12px;color:#45413b">
        Harmonized Home is run by Cristi, an independent Enagic distributor.
        Enagic&reg; and Kangen Water&reg; are trademarks of Enagic Co., Ltd.
        This email does not make medical claims.
      </p>
    </div>
  `;

  try {
    const { error } = await resend.emails.send({
      from,
      to: lead.email,
      subject: copy.subject,
      html,
    });
    if (error) console.error('[notify] confirmation email failed', error);
  } catch (error) {
    console.error('[notify] confirmation email threw', error);
  }
}

/** SMS alert to Cristi only. Deliberately short and content-free. */
export async function sendLeadAlertSms(lead: LeadInput) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;
  const to = process.env.ALERT_SMS_TO;

  if (!accountSid || !authToken || !from || !to) {
    console.error('[notify] SMS alert not configured');
    return;
  }

  try {
    // Imported lazily so the Twilio SDK is not pulled into every server bundle.
    const { default: twilio } = await import('twilio');
    const client = twilio(accountSid, authToken);
    await client.messages.create({
      from,
      to,
      body: `Harmonized Home: new demo request from ${lead.fullName}, ${lead.phone}. Check email.`,
    });
  } catch (error) {
    console.error('[notify] SMS alert failed', error);
  }
}
