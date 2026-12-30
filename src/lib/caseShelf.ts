// What a case card shows besides the case itself: its price and its small picture. Used by the
// Market's cases shelf and the File Factory (components/cases/DesignCard.astro draws both).
import fs from 'node:fs';
import path from 'node:path';
import { downloadGroups, minSupportFor } from './caseDownloads';
import { thumbOf } from './caseThumbs';

export interface CardPrice { paid: boolean; label: string }
export const FREE: CardPrice = { paid: false, label: 'Free download' };

// Paid designs show their minimum support, as the Cases page does; the rest are free downloads.
export const priceOf = ({ c, edition }): CardPrice => {
  const paid = downloadGroups(c.downloads).filter((g) => g.kind === 'paid' && (!edition || !g.edition || g.edition === edition));
  if (!paid.length) return FREE;
  return { paid: true, label: `From $${Math.min(...paid.map((g) => minSupportFor(g.formats)))}` };
};

// The card's picture: the design's first picture as a small WebP (scripts/case-thumbs.mjs), or the
// original until that has been made.
export const pictureOf = (first) => {
  if (!first) return null;
  const thumb = thumbOf(first);
  if (fs.existsSync(path.join(process.cwd(), 'public', thumb))) return thumb;
  console.warn(`cases shelf: no thumbnail for ${first} yet; run node scripts/case-thumbs.mjs`);
  return first;
};
