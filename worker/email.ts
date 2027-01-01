/**
 * Emails about a new lead, sent with the Cloudflare `send_email` binding.
 * Runs after the lead is saved and never throws: a failed email leaves a log line and `leads.email_status`.
 */
import { WELCOME, formatPrice, BRAND, CONTACT_EMAIL, DEPOSIT_PERCENT, DOMAIN, FREE_AD_TIME, LOCAL_PREFIX, payUrl } from '../src/config';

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
  DB: D1Database;
  EMAIL: SendEmail;
  /** Secret: where to send new leads. Must be a verified destination address in Email Routing. */
  LEAD_NOTIFY_EMAIL?: string;
  /** "true" also emails the lead. Needs Workers Paid and a sending domain, see README. */
  SEND_LEAD_CONFIRMATION?: string;
}

const FROM = { email: `leads@${DOMAIN}`, name: BRAND };
const oneLine = (s: string) => s.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ').trim();

export async function sendLeadEmails(env: EmailEnv, lead: Lead) {
  const jobs: Promise<unknown>[] = [
    attempt(lead.id, 'notification', () => notifyOwner(env, lead)).then((status) => saveStatus(env, lead.id, status)),
  ];
  if (env.SEND_LEAD_CONFIRMATION === 'true') {
    jobs.push(attempt(lead.id, 'confirmation', () => confirmToLead(env, lead)));
  }
  await Promise.all(jobs);
}

/** Returns "sent" (Cloudflare took the email, not proof of delivery) or "failed: <code> <reason>". */
async function attempt(id: number, kind: string, send: () => Promise<unknown>) {
  try {
    await send();
    return 'sent';
  } catch (e) {
    const code = (e as { code?: unknown } | null)?.code;
    const reason = [code, e instanceof Error ? e.message : e].filter(Boolean).join(' ');
    console.error(`Lead ${id}: ${kind} email failed`, reason);
    // No addresses in the database copy: the owner's one is a secret.
    return `failed: ${oneLine(reason).replace(/[^\s<>"']+@[^\s<>"']+/g, '[address]')}`.slice(0, 300);
  }
}

async function saveStatus(env: EmailEnv, id: number, status: string) {
  try {
    await env.DB.prepare('UPDATE leads SET email_status = ?1 WHERE id = ?2').bind(status, id).run();
  } catch (e) {
    console.error(`Lead ${id}: email status not saved`, e instanceof Error ? e.message : e);
  }
}

async function notifyOwner(env: EmailEnv, lead: Lead) {
  const to = env.LEAD_NOTIFY_EMAIL?.trim();
  if (!to) throw new Error('LEAD_NOTIFY_EMAIL is not set');
  const rows: [string, string | number][] = [
    ['Lead', lead.id],
    ['Plan', lead.plan],
    ['Name', lead.name],
    ['Email', lead.email],
    ['Website', lead.website],
    [lead.plan.startsWith(LOCAL_PREFIX) ? 'Photos' : 'Product', lead.product_url],
    ['Ad platforms', lead.platforms],
    ['Monthly ad spend', lead.ad_spend],
    ['May show in portfolio', lead.portfolio_ok ? 'yes' : 'no'],
    ['Source', lead.source],
    ['Country', lead.country],
    ['Anything we should know', lead.ad_message],
  ];
  return env.EMAIL.send({
    from: FROM,
    to,
    replyTo: lead.email,
    subject: oneLine(`New lead: ${lead.website} (${[lead.plan, lead.ad_spend].filter(Boolean).join(', ')})`).slice(0, 300),
    text: rows.map(([k, v]) => `${k}: ${v || '-'}`).join('\n'),
  });
}

/** Repeats only the links, not the free text, so the form can't be used to send someone else's message. */
function confirmToLead(env: EmailEnv, lead: Lead) {
  const local = lead.plan.startsWith(LOCAL_PREFIX);
  const plan = lead.plan.replace(LOCAL_PREFIX, '');
  const order = plan !== 'free';
  const pay = payUrl(lead.plan, lead.email, lead.id);
  const welcome = WELCOME.on && plan === 'pilot';
  return env.EMAIL.send({
    from: FROM,
    to: lead.email,
    replyTo: CONTACT_EMAIL,
    subject: order ? `We got your ${plan} request` : local ? 'We got your request' : 'We got your product',
    text: [
      'Thank you. This is what we received:',
      `Website: ${lead.website}${lead.product_url && `\n${local ? 'Photos' : 'Product'}: ${lead.product_url}`}`,
      pay
        ? `If you haven’t paid yet, this is your payment page:\n${pay}\nPrefer a bank transfer? Reply and we’ll send an invoice.`
        : '',
      order
        ? pay
          ? 'After you pay, we’ll email you again within one business day to confirm your order and agree the next steps.'
          : welcome
            ? `We’ll reply within one business day. Your first ad is free and arrives within ${FREE_AD_TIME}. If you like it, you pay ${formatPrice(WELCOME.price)} and we make the other two.`
          : `Within one business day we’ll email you the first ideas and the delivery date. If you like them, you pay ${DEPOSIT_PERCENT}% to start and the rest when you’ve seen the finished ads.`
        : `Your free 10-second ad arrives within ${FREE_AD_TIME}.`,
      'Anything to add or correct? Just reply to this email.',
      BRAND,
    ]
      .filter(Boolean)
      .join('\n\n'),
  });
}
