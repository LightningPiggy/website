// The P Series boards, for the build guide's picker (/build/p-series/).
import { cases, generationOf } from './cases';

export interface Board {
  id: 'p1' | 'p2' | 'p3';
  name: string;
  size: string;
  summary: string;
  image: string;
  imageAlt: string;
  pixels: string;
  sound: string;
  battery: string;
  installing: string;
  cases: number;
}

const casesFor = (name: string) => cases.filter((c) => generationOf(c) === name).length;

export const boards: Board[] = [
  {
    id: 'p1', name: 'P1', size: '2 inch', summary: 'Small, simple and easy to carry',
    image: '/images/cases/zapbox-2-01-720.webp', imageAlt: 'Render of a Lightning Piggy P1 in a pink ZapBox case',
    pixels: '320×240', sound: 'No', battery: 'Yes', installing: 'In your browser', cases: casesFor('P1'),
  },
  {
    id: 'p2', name: 'P2', size: '3.5 inch', summary: 'A bigger screen, with sound',
    image: '/images/cases/zapbox-35-01-720.webp', imageAlt: 'Render of a Lightning Piggy P2 in a pink ZapBox case',
    pixels: '480×320', sound: 'Yes, add a speaker', battery: 'Yes', installing: 'In your browser', cases: casesFor('P2'),
  },
  {
    id: 'p3', name: 'P3', size: '4.3 inch', summary: 'The biggest, sharpest screen',
    image: '/images/cases/zapbox-43-01-720.webp', imageAlt: 'Render of a Lightning Piggy P3 in a pink ZapBox case',
    pixels: '800×480', sound: 'Yes, add a speaker', battery: 'Not yet', installing: 'In your browser, with one extra check', cases: casesFor('P3'),
  },
];
