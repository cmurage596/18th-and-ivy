import { EMAIL, COLOURS, join, saveMember } from '../lib/members.js';
import { sendCard } from '../lib/email.js';

const pub = (m) => ({ number: m.number, name: m.name, city: m.city, colour: m.colour });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (body.company) return res.status(200).json({ ok: true, member: { number: 0 } }); // honeypot
  const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
  const name = String(body.name || '').trim().slice(0, 40);
  const city = String(body.city || '').trim().slice(0, 40);
  const colour = COLOURS.includes(body.colour) ? body.colour : 'ivy';
  if (!EMAIL.test(email)) return res.status(400).json({ ok: false, error: 'Please enter a valid email.' });
  try {
    const { member, existing } = await join({ email, name, city, colour });
    // Each member gets their card by email once, including members who joined before email was switched on.
    let emailed = false;
    if (!member.emailedAt) {
      const mail = await sendCard(member, `https://${req.headers.host}`).catch((e) => ({ sent: false, reason: String(e) }));
      if (mail.sent) {
        emailed = true;
        await saveMember({ ...member, emailedAt: new Date().toISOString() }).catch((e) => console.warn('emailedAt not saved', e));
      } else console.warn('card email not sent', mail.reason);
    }
    return res.status(200).json({ ok: true, existing, emailed, member: pub(member) });
  } catch (err) {
    console.error('join failed', err);
    return res.status(500).json({ ok: false, error: 'Something went wrong. Please try again.' });
  }
}
