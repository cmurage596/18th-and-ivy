import { put, get, list, del, BlobPreconditionFailedError } from '@vercel/blob';
import { createHash } from 'node:crypto';

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const COLOURS = ['ivy', 'navy', 'oxblood', 'purple', 'pink'];
const COUNTER = 'meta/counter.json';

export const memberPath = (email) => `waitlist/${createHash('sha256').update(email).digest('hex').slice(0, 32)}.json`;

async function readJson(pathname) {
  const r = await get(pathname, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return null;
  return { data: JSON.parse(await new Response(r.stream).text()), etag: r.blob.etag };
}

async function countExisting() {
  let n = 0, cursor;
  do {
    const page = await list({ prefix: 'waitlist/', cursor, limit: 1000 });
    n += page.blobs.length;
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return n;
}

// Bumps the shared counter with an etag check so two sign-ups never get the same number.
export async function nextNumber(delta = 1) {
  for (let i = 0; i < 6; i++) {
    const cur = await readJson(COUNTER).catch(() => null);
    const value = (cur ? cur.data.value : await countExisting()) + delta;
    try {
      await put(COUNTER, JSON.stringify({ value }), {
        access: 'private', contentType: 'application/json', addRandomSuffix: false,
        ...(cur ? { allowOverwrite: true, ifMatch: cur.etag } : { allowOverwrite: false }),
      });
      return value;
    } catch (err) {
      if (!(err instanceof BlobPreconditionFailedError) && !/exist/i.test(err.message || '')) throw err;
      await new Promise((r) => setTimeout(r, 80 * (i + 1)));
    }
  }
  throw new Error('Busy, please try again.');
}

export async function findMember(email) {
  const r = await readJson(memberPath(email)).catch(() => null);
  return r ? r.data : null;
}

export async function join({ email, name, city, colour }) {
  const existing = await findMember(email);
  if (existing) return { member: existing, existing: true };
  const number = await nextNumber();
  const member = { number, email, name, city, colour, joinedAt: new Date().toISOString() };
  try {
    await put(memberPath(email), JSON.stringify(member), {
      access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false,
    });
  } catch (err) {
    const raced = await findMember(email);
    if (raced) return { member: raced, existing: true };
    throw err;
  }
  return { member, existing: false };
}

export async function saveMember(member) {
  await put(memberPath(member.email), JSON.stringify(member), {
    access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true,
  });
}

export async function remove(email) {
  await del(memberPath(email));
}
