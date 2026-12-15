#!/usr/bin/env node
/**
 * Writes netlify/functions/lib/download-info.json: for each paid case download (a model: its file
 * name without the extension), the design's title, its entry on the Cases page, its designer and
 * licence, and for a zip the files it holds. The receipt email (btcpay-webhook.js, through
 * lib/downloadReceipt.js) reads it, so the email names the right licence and contents for every
 * design, a new one included, with no change to the email.
 *
 * Usage (from the repo root): node scripts/download-info.mjs [output file]
 *
 * `npm run build` runs it before Astro, so the deployed functions always match src/data/cases.ts
 * and the bundled files. The JSON is generated, so it isn't kept in git.
 * Reads the cases from src/data/cases.ts (Node runs TypeScript files that only use types).
 */
import fs from 'node:fs';
import path from 'node:path';
import { cases, titleOf, anchorOf, editionTitleOf } from '../src/data/cases.ts';

const PAID = '/downloads/cases/';
const DIR = path.join('netlify', 'private', 'downloads', 'cases');
const OUT = process.argv[2] || path.join('netlify', 'functions', 'lib', 'download-info.json');
const SITE = 'https://lightningpiggy.com';
const stemOf = (f) => f.replace(/\.(3mf|stl|step|stp|zip)$/i, '');

// The names of the files in a zip, read from its central directory.
function zipNames(file) {
  const b = fs.readFileSync(file);
  let end = b.length - 22;
  while (end >= 0 && b.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error(`${file}: not a zip`);
  const count = b.readUInt16LE(end + 10);
  let p = b.readUInt32LE(end + 16);
  const names = [];
  for (let i = 0; i < count; i++) {
    if (b.readUInt32LE(p) !== 0x02014b50) throw new Error(`${file}: unreadable zip directory`);
    const utf8 = b.readUInt16LE(p + 8) & 0x800;
    const n = b.readUInt16LE(p + 28);
    const name = b.toString(utf8 ? 'utf8' : 'latin1', p + 46, p + 46 + n);
    if (!name.endsWith('/') && !name.startsWith('__MACOSX/')) names.push(name);
    p += 46 + n + b.readUInt16LE(p + 30) + b.readUInt16LE(p + 32);
  }
  return names;
}

const bundled = fs.readdirSync(DIR);
const info = {};
for (const c of cases) {
  for (const d of c.downloads || []) {
    if (!d.url.startsWith(PAID)) continue;
    const file = decodeURIComponent(d.url.slice(PAID.length));
    const model = stemOf(file);
    // an edition is titled as the Cases page titles it: "P1 ZapStand · Lion"
    const edition = d.edition && (c.editions || []).find((e) => e.id === d.edition);
    const entry = {
      title: edition ? editionTitleOf(c, edition) : titleOf(c),
      page: `${SITE}/build/cases/#${anchorOf(c)}`,
      creator: c.creator?.name || null,
      licence: c.licence?.name ? { name: c.licence.name, url: c.licence.url || null } : null,
    };
    const zips = bundled.filter((f) => stemOf(f) === model && /\.zip$/i.test(f));
    if (zips.length) entry.contents = Object.fromEntries(zips.map((z) => [z, zipNames(path.join(DIR, z))]));
    info[model] = entry;
  }
}

fs.writeFileSync(OUT, JSON.stringify(info, null, 2) + '\n');
console.log(`${OUT}: ${Object.keys(info).length} paid downloads`);
