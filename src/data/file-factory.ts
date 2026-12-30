// The File Factory's own designs: files for other projects, or for no project at all. The page
// (/build/file-factory/) lists them among the piggy cases, newest first, and each one here gets a
// page of its own (/build/file-factory/<id>/).
// To add a design, put its print files in public/files/file-factory/<id>/ and its picture in
// public/images/file-factory/, then add an entry below.
// Cases for a Lightning Piggy belong in src/data/cases.ts instead: the File Factory shows those too.

type Link = { label: string; url: string };

export type Design = {
  id: string; // its page's address, and its folder name
  name: string;
  published: string; // the day its first files went online: it sets the order
  project: string; // what it's for: the filter's first step
  tag: string; // what kind of thing it is: Case, Keychain, Bookmark...
  description: string;
  fitsPiggy: boolean; // whether it fits a Lightning Piggy: every card says so
  fits: string; // what it's made for
  image: string; // square, at least 1200 x 1200
  imageAlt: string;
  specs: { label: string; value: string }[];
  steps?: string[]; // how to print it
  creators: { role: string; name: string; url?: string }[];
  licences: { name: string; url: string; note?: string }[]; // one per part, when they differ
  downloads: Link[];
  links?: Link[]; // more to read, on other sites
};

export const designs: Design[] = [
  {
    id: 'piggy-goldfish-case',
    name: 'Piggy Goldfish case',
    published: '2026-12-30',
    project: 'Goldfish',
    tag: 'Case',
    description:
      "A Piggy case for Goldfish, Alby's open source bitcoin signer that you build yourself. The pig's yellow eye sits right around the camera.",
    fitsPiggy: false,
    fits: "Made only for Alby's Goldfish, on the Waveshare RP2350-Touch-LCD-2 board.",
    image: '/images/file-factory/piggy-goldfish-case.webp',
    imageAlt:
      'Black Goldfish case with Piggy in dark pink and a yellow bolt at the top, and a pig made of light pink squares whose yellow eye is around the camera hole',
    specs: [
      { label: 'Size', value: '37.1 × 58.7 × 16.9 mm' },
      { label: 'Material', value: 'PLA in four colours: 1 black, 2 dark pink, 3 light pink, 4 yellow' },
      { label: 'Nozzle and layers', value: '0.4 mm nozzle, 0.2 mm layers' },
      { label: 'Support', value: 'None' },
    ],
    steps: [
      'Open the file in PrusaSlicer, OrcaSlicer or Bambu Studio. If the program says it only loads the geometry, press OK.',
      'Choose your own printer, and set filaments 1 to 4 to the colours above.',
      'Print it with the back facing down, without support.',
    ],
    creators: [
      { role: 'Case', name: 'Alby', url: 'https://goldfish.getalby.com/' },
      { role: 'Piggy design', name: 'Jake' },
    ],
    licences: [
      { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/', note: 'for the Piggy design' },
      { name: 'MIT', url: '/files/file-factory/piggy-goldfish-case/LICENSE-goldfish.txt', note: 'for the case, © 2026 Alby Inc.' },
    ],
    downloads: [
      { label: 'Download 3MF file', url: '/files/file-factory/piggy-goldfish-case/piggy-goldfish-case.3mf' },
    ],
    links: [
      { label: 'About Goldfish', url: 'https://goldfish.getalby.com/' },
      { label: 'Parts list', url: 'https://goldfish.getalby.com/parts/' },
      { label: 'Assembly guide', url: 'https://goldfish.getalby.com/assemble/' },
    ],
  },
];
