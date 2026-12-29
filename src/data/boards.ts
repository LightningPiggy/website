// The boards each build guide can be for: the guide's picker (components/build/BoardPicker.astro)
// shows them as cards and in the "Compare them" table. The first board is the one a guide opens on.
// A new board also needs a line in global.css (.board-guide) and pictures in board-pictures.ts.
import { anchorOf, cardIdOf, cases, generationOf } from './cases';

export interface Board {
  id: 'p1' | 'p2' | 'p3' | '2.13' | '2.66'; // in data-for="…" in the guides, and in the address (?board=…)
  name: string;
  tag: string; // the pink line on the card
  detail?: string; // after the name on the small buttons inside the steps
  summary: string;
  image: string;
  imageAlt: string;
  facts: Record<string, string>; // the compare table's rows, the same ones for every board of a guide
  cases: { count: number; href: string };
}
export interface BoardSeries { intro: string; boards: Board[] }

const casesFor = (name: string) => ({
  count: cases.filter((c) => generationOf(c) === name).length,
  href: `/build/cases/?for=${name.toLowerCase()}`,
});
const legoBlock = cases.find((c) => anchorOf(c) === 'legoblock');

const pSeries: BoardSeries = {
  intro: 'They all run the same app.',
  boards: [
    {
      id: 'p1', name: 'P1', tag: '2 inch', detail: '2 inch', summary: 'Small, simple and easy to carry',
      image: '/images/cases/zapbox-2-01-720.webp', imageAlt: 'Render of a Lightning Piggy P1 in a pink ZapBox case',
      facts: { Screen: '2 inch', Pixels: '320×240', 'Payment sounds': 'No', 'Shows battery level': 'Yes', Installing: 'In your browser' },
      cases: casesFor('P1'),
    },
    {
      id: 'p2', name: 'P2', tag: '3.5 inch', detail: '3.5 inch', summary: 'A bigger screen, with sound',
      image: '/images/cases/zapbox-35-01-720.webp', imageAlt: 'Render of a Lightning Piggy P2 in a pink ZapBox case',
      facts: { Screen: '3.5 inch', Pixels: '480×320', 'Payment sounds': 'Yes, add a speaker', 'Shows battery level': 'Yes', Installing: 'In your browser' },
      cases: casesFor('P2'),
    },
    {
      id: 'p3', name: 'P3', tag: '4.3 inch', detail: '4.3 inch', summary: 'The biggest, sharpest screen',
      image: '/images/cases/zapbox-43-01-720.webp', imageAlt: 'Render of a Lightning Piggy P3 in a pink ZapBox case',
      facts: { Screen: '4.3 inch', Pixels: '800×480', 'Payment sounds': 'Yes, add a speaker', 'Shows battery level': 'Not yet', Installing: 'In your browser, with one extra check' },
      cases: casesFor('P3'),
    },
  ],
};

const classic: BoardSeries = {
  intro: 'They both run the same firmware.',
  boards: [
    {
      id: '2.13', name: '2.13 inch', tag: 'Recommended', summary: 'Easy to buy, easy to install, and most of our cases fit it',
      image: '/images/boards/classic-213-card.webp', imageAlt: 'Render of a Lightning Piggy Classic with the 2.13 inch screen in a pink ZapBox case',
      facts: { Screen: '2.13 inch e-paper', Pixels: '250×122', 'Board size': '66 × 37 mm', 'USB port': 'Micro USB', Installing: 'In your browser', 'Where to get one': 'LILYGO and resellers' },
      cases: casesFor('Classic'),
    },
    {
      id: '2.66', name: '2.66 inch', tag: 'No longer made', summary: 'A bigger screen, if you have one or can find one',
      image: '/images/boards/classic-266-card.webp', imageAlt: 'Render of a Lightning Piggy Classic with the 2.66 inch screen in a pink LegoBlock case',
      facts: { Screen: '2.66 inch e-paper', Pixels: '296×152', 'Board size': '78 × 37 mm', 'USB port': 'USB-C', Installing: 'In your browser, with a USB adapter', 'Where to get one': 'Remaining stock at resellers' },
      cases: { count: 1, href: `/build/cases/#${cardIdOf(legoBlock)}` },
    },
  ],
};

export const boardSeries = { 'p-series': pSeries, classic };
export type SeriesName = keyof typeof boardSeries;
