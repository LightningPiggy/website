// Netlify function: the admin's side of the vouchers (the rules: lib/vouchers.js). Behind the same
// shared key as the vendor applications (vendor-submissions.js): Authorization: Bearer <key>.
//
//   GET  -> { vouchers: [{ number, for, issuedAt, state, claimedAt?, cancelledAt?, design? }],
//             designs: [{ file, title }] }        the designs one can be issued for
//   POST { action: 'issue', number, for }         for: 'any' or a design's file name
//        -> { ok: true }; asking again for the same voucher is safe
//   POST { action: 'cancel', number }
//        -> { ok: true }; 409 { code: 'claimed', ... } when it was used first
//
// An error is { error, code }. The admin makes the numbers and remembers who they were for.
//
// Environment variables (set in Netlify):
//   ADMIN_SYNC_TOKEN - shared secret required to call this function
import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';
import vouchers from './lib/vouchers.js';

const json = (status, obj) => Response.json(obj, { status, headers: { 'Cache-Control': 'no-store' } });
const digest = (s) => crypto.createHash('sha256').update(s).digest();

function authorized(req) {
  const token = (req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '').trim();
  return token !== '' && crypto.timingSafeEqual(digest(token), digest(process.env.ADMIN_SYNC_TOKEN));
}

export default async (req, context) => {
  if (!process.env.ADMIN_SYNC_TOKEN) return json(500, { error: 'ADMIN_SYNC_TOKEN is not configured on the server.', code: 'setup' });
  if (!authorized(req)) return json(401, { error: 'Unauthorized', code: 'key' });
  if (req.method !== 'GET' && req.method !== 'POST') return json(405, { error: 'Method not allowed', code: 'method' });
  let body = {};
  if (req.method === 'POST') {
    try { body = await req.json(); } catch { return json(400, { error: 'Invalid JSON body', code: 'question' }); }
  }

  try {
    const book = vouchers.createVouchers({ store: getStore({ name: vouchers.storeNameFor(context), consistency: 'strong' }) });
    if (req.method === 'GET') {
      return json(200, { vouchers: await book.list(), designs: book.designs.filter((d) => d.covered).map(({ file, title }) => ({ file, title })) });
    }
    const number = vouchers.readNumber(body?.number);
    if (!number) return json(400, { error: 'That is not a voucher number', code: 'number' });
    if (body.action === 'issue') {
      const { refused } = await book.issue(number, body.for);
      if (refused === 'design') return json(400, { error: 'Vouchers can\'t be issued for that design', code: 'design' });
      if (refused === 'taken') return json(409, { error: 'That number is already a voucher for something else', code: 'taken' });
      return json(200, { ok: true, number });
    }
    if (body.action === 'cancel') {
      const v = await book.cancel(number);
      if (v.state === 'unknown') return json(404, { error: 'No such voucher', code: 'gone' });
      if (v.state === 'claimed') return json(409, { error: 'It has been used already', code: 'claimed', claimedAt: v.claimedAt, design: v.design });
      return json(200, { ok: true, number });
    }
    return json(400, { error: 'action must be "issue" or "cancel"', code: 'question' });
  } catch (err) {
    console.error('voucher-admin:', req.method, 'failed:', vouchers.forLog(err));
    return json(502, { error: 'The vouchers can\'t be read or written just now', code: 'store' });
  }
};
