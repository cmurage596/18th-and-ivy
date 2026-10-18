const COLOURS = {
  ivy: ['Ivy Green', '#1F3B2D', '#2A4A3B'],
  navy: ['Members Navy', '#1B2638', '#26344B'],
  oxblood: ['Oxblood', '#6E1F2B', '#83303D'],
  purple: ['Royal Purple', '#4B2A6B', '#5D3A7E'],
  pink: ['Royal Pink', '#A93D6E', '#BC5482'],
};
const esc = (v) => String(v || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(3, '0');

export function cardEmail(member, site) {
  const [, base, light] = COLOURS[member.colour] || COLOURS.ivy;
  const name = esc(member.name) || 'Founding Member';
  const serif = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
  const sans = "Jost,'Helvetica Neue',Arial,sans-serif";
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#F3EBDC;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3EBDC;"><tr><td align="center" style="padding:40px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;">
<tr><td style="font-family:${serif};font-size:22px;letter-spacing:4px;color:#1F3B2D;padding-bottom:28px;">18TH <i style="color:#B08D57;">&amp;</i> IVY</td></tr>
<tr><td style="font-family:${serif};font-size:34px;line-height:1.1;color:#1B2638;padding-bottom:12px;">Welcome to the clubhouse, ${name}.</td></tr>
<tr><td style="font-family:${sans};font-size:16px;line-height:1.6;color:#1B2638;padding-bottom:28px;">You are Founding Member No. ${pad(member.number)} of The 18th Club. Founding members get first access to the debut collection and invitations to Clubhouse Nights.</td></tr>
<tr><td bgcolor="${base}" style="background:${base};background-image:linear-gradient(135deg,${light},${base});border-radius:16px;padding:10px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #8C7246;border-radius:10px;">
<tr><td style="padding:22px 24px 0;font-family:${sans};font-size:11px;letter-spacing:3px;color:#B08D57;">THE 18TH CLUB</td>
<td align="right" style="padding:22px 24px 0;font-family:${serif};font-size:22px;font-weight:bold;letter-spacing:1px;color:#B08D57;">No. ${pad(member.number)}</td></tr>
<tr><td colspan="2" style="padding:56px 24px 0;font-family:${sans};font-size:10px;letter-spacing:3px;color:#B08D57;">MEMBER</td></tr>
<tr><td colspan="2" style="padding:2px 24px 0;font-family:${serif};font-size:34px;font-weight:bold;color:#F3EBDC;">${name}</td></tr>
<tr><td style="padding:34px 24px 22px;font-family:${sans};font-size:11px;letter-spacing:2px;color:#E9E0CE;">${esc(member.city).toUpperCase() || '&nbsp;'}</td>
<td align="right" style="padding:34px 24px 22px;font-family:${sans};font-size:11px;letter-spacing:2px;color:#E9E0CE;">FOUNDING MEMBER</td></tr>
</table></td></tr>
<tr><td style="padding:32px 0 0;" align="left"><a href="${site}/#join" style="display:inline-block;background:#1F3B2D;color:#F3EBDC;font-family:${sans};font-size:12px;letter-spacing:3px;text-decoration:none;padding:16px 26px;border-radius:2px;">VISIT THE CLUBHOUSE</a></td></tr>
<tr><td style="font-family:${sans};font-size:12px;line-height:1.6;color:#56606f;padding-top:36px;">Tradition Reimagined. You are getting this because you joined the 18th &amp; Ivy list.</td></tr>
</table></td></tr></table></body></html>`;
  const text = `Welcome to the clubhouse, ${member.name || 'Founding Member'}.\n\nYou are Founding Member No. ${pad(member.number)} of The 18th Club.\n\n${site}`;
  return { subject: `Your 18th Club card: Founding Member No. ${pad(member.number)}`, html, text };
}

// Sends the card through Resend. Without a verified domain Resend only delivers to the account owner's inbox.
export async function sendCard(member, site) {
  const key = process.env.RESEND_API_KEY || process.env.Resend;
  if (!key) return { sent: false, reason: 'no-key' };
  const { subject, html, text } = cardEmail(member, site);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: process.env.MAIL_FROM || '18th & Ivy <onboarding@resend.dev>',
      to: [member.email], subject, html, text,
    }),
  });
  if (!r.ok) return { sent: false, reason: `resend ${r.status}: ${(await r.text()).slice(0, 200)}` };
  return { sent: true };
}
