/**
 * Emails about a new lead, sent with the Cloudflare `send_email` binding.
 * Runs after the lead is saved and never throws: a failed email only leaves a log line.
 */
import { BRAND, CONTACT_EMAIL, DOMAIN, FREE_AD_TIME } from '../src/config';

export interface Lead {
  id: number;
  plan: string;
  name: string;
  email: string;
  website: string;
  product_url: string;
  ad_message: string;
  platforms: string;
  ad_spend: string;
  portfolio_ok: number;
  source: string;
  country: string;
}

export interface EmailEnv {
  EMAIL: SendEmail;
  /** Secret: where to send new leads. Must be a verified destination address in Email Routing. */
  LEAD_NOTIFY_EMAIL?: string;
  /** "true" also emails the lead. Needs Workers Paid and a sending domain, see README. */
  SEND_LEAD_CONFIRMATION?: string;
}

const FROM = { email: `leads@${DOMAIN}`, name: BRAND };
const oneLine = (s: string) => s.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ').trim();

export async function sendLeadEmails(env: EmailEnv, lead: Lead) {
  const jobs = [attempt(lead.id, 'notification', () => notifyOwner(env, lead))];
  if (env.SEND_LEAD_CONFIRMATION === 'true') {
    jobs.push(attempt(lead.id, 'confirmation', () => confirmToLead(env, lead)));
  }
  await Promise.all(jobs);
}

async function attempt(id: number, kind: string, send: () => Promise<unknown>) {
  try {
    await send();
  } catch (e) {
    console.error(`Lead ${id}: ${kind} email failed`, e instanceof Error ? e.message : e);
  }
}

function notifyOwner(env: EmailEnv, lead: Lead) {
  if (!env.LEAD_NOTIFY_EMAIL) throw new Error('LEAD_NOTIFY_EMAIL is not set');
  const rows: [string, string | number][] = [
    ['Lead', lead.id],
    ['Plan', lead.plan],
    ['Name', lead.name],
    ['Email', lead.email],
    ['Website', lead.website],
    ['Product', lead.product_url],
    ['Ad platforms', lead.platforms],
    ['Monthly ad spend', lead.ad_spend],
    ['May show in portfolio', lead.portfolio_ok ? 'yes' : 'no'],
    ['Source', lead.source],
    ['Country', lead.country],
    ['What the ad should say', lead.ad_message],
  ];
  return env.EMAIL.send({
    from: FROM,
    to: env.LEAD_NOTIFY_EMAIL,
    replyTo: lead.email,
    subject: oneLine(`New lead: ${lead.website} (${lead.plan}, ${lead.ad_spend})`).slice(0, 300),
    text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
  });
}

/** Repeats only the links, not the free text, so the form can't be used to send someone else's message. */
function confirmToLead(env: EmailEnv, lead: Lead) {
  const pilot = lead.plan === 'pilot';
  return env.EMAIL.send({
    from: FROM,
    to: lead.email,
    replyTo: CONTACT_EMAIL,
    subject: pilot ? 'We got your pilot request' : 'We got your product',
    text: [
      'Thank you. This is what we received:',
      `Website: ${lead.website}\nProduct: ${lead.product_url}`,
      pilot
        ? 'We’ll reply within one business day with your invoice and next steps.'
        : `Your free 10-second ad arrives within ${FREE_AD_TIME}.`,
      'Anything to add or correct? Just reply to this email.',
      BRAND,
    ].join('\n\n'),
  });
}
