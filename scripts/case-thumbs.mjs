#!/usr/bin/env node
/**
 * Writes a small WebP of each case's first picture (on a case with editions, of each edition's),
 * next to the original, for the cards on the Market's cases shelf (/market/#cases):
 * <picture>-720.webp, 720 pixels wide (about twice the size a card shows it).
 *
 * Usage (from the repo root): node scripts/case-thumbs.mjs [--force]
 *
 * Run it after adding a case or changing a case's first picture. It skips thumbnails that already
 * exist unless --force is given, and never touches an original. Until a case has its thumbnail,
 * the shelf shows the original picture and the build says so.
 * Reads the cases from src/data/cases.ts (Node runs TypeScript files that only use types).
 * Uses the sharp that Astro already installs for its image service.
 */
import sharp from 'sharp';
import fs from 'node:fs';
import { shelfCards } from '../src/data/cases.ts';
import { thumbOf } from '../src/lib/caseThumbs.ts';

const force = process.argv.includes('--force');

for (const { title, picture: first } of shelfCards) {
  if (!first) { console.log(`no picture: ${title}`); continue; }
  const src = 'public' + first;
  const out = 'public' + thumbOf(first);
  if (!force && fs.existsSync(out)) { console.log(`skip ${out} (exists)`); continue; }
  const info = await sharp(src)
    .rotate() // apply any EXIF orientation, since WebP output drops the tag
    .resize({ width: 720, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(out);
  console.log(`${out}  ${info.width}x${info.height}  ${Math.round(fs.statSync(src).size / 1024)} KB -> ${Math.round(info.size / 1024)} KB`);
}
