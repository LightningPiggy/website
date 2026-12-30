// The case filter's groups (generation, board, model) for a list of case cards, and the data-
// attributes each card needs for it. Drawn by components/cases/CaseFilter.astro, on the Cases page
// and on the Market's cases shelf.
import { generationOf, boardsOf } from '../data/cases';

const orderBy = (order: string[]) => (a: string, b: string) => order.indexOf(a) - order.indexOf(b);
export const familyOf = (c) => c.family ?? c.name;
// The order the boards are listed in, here and in the File Factory's filter.
export const BOARD_ORDER = ['ESP32-P4 4.3 inch', 'ESP32-S3 3.5 inch', 'ESP32-S3 2 inch', 'ESP32-T5 2.13 inch', 'ESP32-T5 2.66 inch'];

export interface Facet {
  key: 'generation' | 'board' | 'model';
  label: string;
  options: { value: string; count: number; accent: boolean }[];
}

// list: the case of each card, so a case with a card per edition is in it once per edition.
export function caseFacets(list: any[]) {
  // A model only gets its own filter when more than one card carries the name; one-offs are
  // grouped under "Other" so the row does not sprawl.
  const names = new Map<string, number>();
  for (const c of list) names.set(familyOf(c), (names.get(familyOf(c)) ?? 0) + 1);
  const modelOf = (c) => (names.get(familyOf(c))! > 1 ? familyOf(c) : 'Other');

  // Option order is fixed here so the UI is stable. The counts are rendered into the HTML so the
  // script's first render() changes no text: when it filled them in, the buttons widened, the rows
  // rewrapped and the case list jumped down.
  const facet = (key: Facet['key'], label: string, valuesOf: (c) => string[], sort: (a: string, b: string) => number, accent: string[] = []): Facet => ({
    key,
    label,
    options: [...new Set(list.flatMap(valuesOf))].sort(sort)
      .map((value) => ({ value, count: list.filter((c) => valuesOf(c).includes(value)).length, accent: accent.includes(value) })),
  });
  const facets = [
    facet('generation', 'Generation', (c) => [generationOf(c)], orderBy(['P3', 'P2', 'P1', 'Classic']), ['P1', 'P2', 'P3']),
    facet('board', 'Board', boardsOf, orderBy(BOARD_ORDER), ['ESP32-S3 2 inch', 'ESP32-S3 3.5 inch', 'ESP32-P4 4.3 inch']),
    facet('model', 'Model', (c) => [modelOf(c)], (a, b) => Number(a === 'Other') - Number(b === 'Other')),
  ];

  // a case that fits two boards has both in data-board, split by "|"
  const filterAttrs = (c) => ({ 'data-generation': generationOf(c), 'data-board': boardsOf(c).join('|'), 'data-model': modelOf(c) });
  return { facets, filterAttrs };
}
