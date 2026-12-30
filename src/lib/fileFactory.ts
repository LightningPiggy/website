// The File Factory's cards and its filter: every piggy case from src/data/cases.ts and every design
// from src/data/file-factory.ts, on one page.
//
// The filter opens step by step. Each card has a path (two when it fits two boards), and picking an
// option shows the cards under it and the next row:
//   Lightning Piggy > P1 · ESP32-S3 2 inch > ZapStand
//   Goldfish > Case
// A new project, board or model needs no change here: its row and counts come from the cards.
import { boardsOf, generationOf, newestFirst, shelfCards, slugOf, tagLabelOf } from '../data/cases';
import { designs } from '../data/file-factory';
import type { Design } from '../data/file-factory';
import { BOARD_ORDER, familyOf } from './caseFacets';
import { FREE, pictureOf, priceOf } from './caseShelf';

export const PIGGY = 'Lightning Piggy';
export const pageOf = (d: Design) => `/build/file-factory/${d.id}/`;
export const fitLabelOf = (d: Design) => (d.fitsPiggy ? 'Fits a Lightning Piggy' : "Doesn't fit a Lightning Piggy");

const piggyCards = shelfCards.map((card) => ({
  published: card.c.published as string,
  href: card.href,
  title: card.title,
  picture: pictureOf(card.picture),
  alt: card.alt ?? `${card.title} case for Lightning Piggy`,
  price: priceOf(card),
  by: card.c.creator.name,
  label: tagLabelOf(card.c),
  warning: undefined as string | undefined,
  // the generation goes with its board, so the two are one step
  paths: boardsOf(card.c).map((board) => [PIGGY, `${generationOf(card.c)} · ${board}`, familyOf(card.c)]),
}));

const designCards = designs.map((d) => ({
  published: d.published,
  href: pageOf(d),
  title: d.name,
  picture: d.image as string | null,
  alt: d.imageAlt,
  price: FREE,
  by: d.creators.map((c) => c.name).join(' and '),
  label: d.fits,
  warning: d.fitsPiggy ? undefined : fitLabelOf(d),
  paths: [[d.project, d.tag]],
}));

export const factoryCards = newestFirst([...piggyCards, ...designCards]).map((card) => ({
  ...card,
  // "lightning-piggy/p1-esp32-s3-2-inch/zapstand", split by "|"
  dataPaths: card.paths.map((path) => path.map(slugOf).join('/')).join('|'),
}));

export interface FilterRow {
  parent: string; // the path the row opens under; '' for the first row
  label: string;
  total: number;
  options: { path: string; label: string; count: number }[];
}

// The rows, one per step. A row with a single option is left out: it would have nothing to choose.
const labelOf = (path: string[]) => (path.length === 1 ? 'Project' : path.length === 3 ? 'Model' : path[0] === PIGGY ? 'Board' : 'Type');
const rows = new Map<string, FilterRow>();
for (const card of factoryCards) {
  const counted = new Set<string>(); // a card with two paths counts once in a row and an option
  for (const path of card.paths) {
    path.forEach((option, i) => {
      const parent = path.slice(0, i).map(slugOf).join('/');
      const own = path.slice(0, i + 1).map(slugOf).join('/');
      if (!rows.has(parent)) rows.set(parent, { parent, label: labelOf(path.slice(0, i + 1)), total: 0, options: [] });
      const row = rows.get(parent)!;
      if (!counted.has(`${parent}|`)) { counted.add(`${parent}|`); row.total++; }
      let entry = row.options.find((o) => o.path === own);
      if (!entry) row.options.push((entry = { path: own, label: option, count: 0 }));
      if (!counted.has(own)) { counted.add(own); entry.count++; }
    });
  }
}
const boardRank = (label: string) => BOARD_ORDER.findIndex((b) => label.endsWith(b));
// our own project first; the others, and the models, in the order of the cards
rows.get('')!.options.sort((a, b) => Number(b.label === PIGGY) - Number(a.label === PIGGY));
for (const row of rows.values()) if (row.label === 'Board') row.options.sort((a, b) => boardRank(a.label) - boardRank(b.label));

export const filterRows = [...rows.values()].filter((r) => r.parent === '' || r.options.length > 1);
