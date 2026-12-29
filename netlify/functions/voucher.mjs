// Netlify function: a visitor's voucher for a free case download (the rules: lib/vouchers.js).
//
//   POST /api/voucher  { number }             -> how it stands; uses nothing up
//   POST /api/voucher  { number, use: file }  -> uses it for that file's design
//        { state, any?, design?: { file, title }, files?, claimedAt? }, where state is unclaimed,
//        claimed, cancelled, withdrawn (its design is no longer offered), other (it isn't for that
//        design) or unknown
//   GET  /api/voucher?number=<number>&file=<name>  -> the file, once the voucher was used for it
//
// Opening a link never uses a voucher up, only the second question does. The number is a key, so
// it is never logged.
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { getStore } from '@netlify/blobs';
import downloads from './lib/downloads.js';
import vouchers from './lib/vouchers.js';

const HEADERS = { 'Cache-Control': 'private, no-store' };
const json = (status, obj) => Response.json(obj, { status, headers: HEADERS });

export default async (req, context) => {
  if (req.method !== 'GET' && req.method !== 'POST') return json(405, { error: 'Method not allowed' });
  let typed, file;
  if (req.method === 'GET') {
    const q = new URL(req.url).searchParams;
    [typed, file] = [q.get('number'), q.get('file')];
  } else {
    let body;
    try { body = await req.json(); } catch { return json(400, { error: 'Invalid JSON body' }); }
    [typed, file] = [body?.number, body?.use];
  }
  // Something that can't be a number gets the same answer as one we never issued.
  const number = vouchers.readNumber(typed);
  if (!number) return json(404, { state: 'unknown' });

  try {
    const book = vouchers.createVouchers({ store: getStore({ name: vouchers.storeNameFor(context), consistency: 'strong' }) });
    if (req.method === 'POST') {
      const v = file === undefined ? await book.look(number) : await book.use(number, file);
      return json(v.state === 'unknown' ? 404 : 200, v);
    }
    const full = downloads.resolveFile(await book.opens(number, file));
    if (!full) return json(404, { error: 'This voucher does not open that file' });
    const name = path.basename(full);
    return new Response(Readable.toWeb(fs.createReadStream(full)), {
      headers: {
        ...HEADERS,
        'Content-Type': downloads.contentTypeFor(name),
        'Content-Disposition': `attachment; filename="${name}"`,
        'Content-Length': String(fs.statSync(full).size),
      },
    });
  } catch (err) {
    console.error('voucher:', req.method, 'failed:', vouchers.forLog(err));
    return json(503, { state: 'unavailable' });
  }
};

export const config = {
  path: '/api/voucher',
  // One person needs three requests. A whole meetup may share one address.
  rateLimit: { windowLimit: 60, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
