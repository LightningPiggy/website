// The cases and enclosures: the Cases page (/build/cases/) shows them in full, and the Market's
// cases shelf (/market/#cases) as cards. Paid downloads are checked against the bundled files
// when the site is built (src/lib/caseDownloads.ts).

// edition: on a card with editions, the one edition the file belongs to (others hide it)
export type Dl = { label: string; url: string; source?: string; edition?: string };

// An extra-hardware shop link: the page shows each visitor their own Amazon store first.
export type HwLink = { url: string; source: string };

// What a case needs care with, besides the small parts every case has and the batteries at the top of the
// Cases page: `safety` on a case shows these on its card (components/ui/SafetyNote.astro). Printers and
// printed edges aren't here: a printer's own maker warns about those.
export type Safety = 'solder' | 'battery' | 'laser' | 'scissors';

const robotechyRepo = 'https://github.com/BenGWeeks/lightning-piggy-model';
const robotechyCreator = { name: 'Ben Weeks and Lightning Piggy contributors', url: robotechyRepo };
const robotechyLicence = { name: 'MIT', url: `${robotechyRepo}/blob/main/LICENSE` };

// published: the day the design's first files went online, here or in the LightningPiggy/cases repository
// (for the Classic ROBOTECHY, the day this website began). It sets the order, so a new design goes to the
// top by itself, wherever it's added below. A new version of the files doesn't change it.
export const newestFirst = <T extends { published: string }>(list: T[]): T[] =>
  [...list].sort((a, b) => b.published.localeCompare(a.published));

const allCases = [
  {
    name: 'ROBOTECHY Piglet',
    published: '2026-12-14',
    landscape: true,
    imageAlts: [
      'Piglet display side with the Waveshare screen and yellow forehead bolt',
      'AI illustration of Piglet on a garden table with a ginger cat',
      'Piglet speaker side with a lightning bolt in the grille',
      'Piglet assembly with speaker gasket, locking five-wire sound harness, alternative camera ribbon and both USB-C tray designs',
    ],
    family: 'ROBOTECHY',
    anchor: 'p1-robotechy-piglet',
    tag: 'ESP32-S3 2 inch',
    description: 'At 145 mm from snout to rump, Piglet fits on a small desk. The two halves, eye inserts and USB-C socket trays fit on one Prusa MK3S+ plate with room for the camera cradle and key.',
    images: [
      '/images/cases/robotechy-p1-piglet-display.jpg',
      '/images/cases/robotechy-p1-piglet-scene.webp',
      '/images/cases/robotechy-p1-piglet-speaker.jpg',
      '/images/cases/robotechy-p1-piglet-exploded.jpg',
    ],
    specs: {
      board: 'Waveshare ESP32-S3-Touch-LCD-2',
      displaySize: '2 inch',
      material: 'PLA',
      printing: 'Print both halves with the centre seam on the bed. The single-colour 66 mm build uses about 281 g of PLA. Use the PrusaSlicer project on GitHub for painted supports.',
      notes: 'Choose sound or camera. A locking five-wire lead connects the amplifier to the display. For camera use, unplug that lead. The 8° cradle trial uses an Adafruit 4524 coupler and a 24-pin Type A ribbon. Check the build guide before buying parts. The gallery includes an AI illustration and CAD renders.',
    },
    creator: robotechyCreator,
    licence: robotechyLicence,
    downloads: [
      { label: 'Download STL files', url: '/downloads/cases/robotechy-p1-piglet.zip' },
      { label: 'Piglet build guide', url: `${robotechyRepo}/tree/main/Piglet` },
      { label: 'Source on GitHub', url: robotechyRepo },
      { label: 'Ask about printed cases', url: 'https://www.robotechy.com/' },
    ],
  },
  {
    name: 'ROBOTECHY Daddy',
    published: '2026-12-14',
    landscape: true,
    imageAlts: [
      'Daddy display side with the Waveshare screen and yellow forehead bolt',
      'AI illustration of Daddy on a desk with a pink USB-C tail',
      'Daddy speaker side with a lightning bolt in the grille',
      'Exploded view of Daddy showing the two shells, display, speaker and fixings',
    ],
    family: 'ROBOTECHY',
    anchor: 'p3-robotechy-daddy',
    tag: 'ESP32-P4 4.3 inch',
    description: 'Daddy has a wide 4.3-inch screen on one side and a lightning-bolt speaker grille on the other. The 207 mm body opens along the centre seam. The USB-C cable curls into a tail and unplugs for travel.',
    images: [
      '/images/cases/robotechy-p3-daddy-display.jpg',
      '/images/cases/robotechy-p3-daddy-scene.webp',
      '/images/cases/robotechy-p3-daddy-speaker.jpg',
      '/images/cases/robotechy-p3-daddy-exploded.jpg',
    ],
    specs: {
      board: 'Waveshare ESP32-P4-WIFI6-Touch-LCD-4.3',
      displaySize: '4.3 inch',
      material: 'PLA',
      printing: 'Print one half per MK3S+ plate with the centre seam on the bed. Allow about 522 g of PLA for both halves and the two USB-C socket trays.',
      notes: 'The ZIP includes plain eyes and an optional camera mount. See GitHub for the LED eye and two-colour versions. The gallery shows an AI illustration and CAD renders with optional features.',
    },
    creator: robotechyCreator,
    licence: robotechyLicence,
    downloads: [
      { label: 'Download STL files', url: '/downloads/cases/robotechy-p3-daddy.zip' },
      { label: 'Daddy build guide', url: `${robotechyRepo}/blob/main/BUILD.md` },
      { label: 'Source on GitHub', url: robotechyRepo },
      { label: 'Ask about printed cases', url: 'https://www.robotechy.com/' },
    ],
  },
  {
    name: 'ZapStand',
    published: '2026-08-31',
    anchor: 'p1-zapstand',
    tag: 'ESP32-S3 2 inch',
    description: "The 'ZapStand' desk edition sits at a comfortable viewing angle on your desk or counter, keeping the screen easy to see and easy to tap. Its party trick is the swappable badge: a printed insert presses into a slot on the front, where small tabs hold it, and pushes back out through a window underneath, so you can change it in seconds - print your name, your favourite project's logo, or whatever you fancy, and show it off alongside your Piggy.",
    // Four of the designs, until a chip is picked: then that design's own pictures (editions, below)
    images: [
      '/images/cases/zapstand-lcd-01.png',
      '/images/cases/zapstand-piggy-01.jpg',
      '/images/cases/zapstand-kitty-01.jpg',
      '/images/cases/zapstand-bunny-01.jpg',
    ],
    imageAlts: [
      'P1 ZapStand Classic, a pink desk stand with a PIGGY badge',
      'P1 ZapStand Piggy, a pink pig holding the screen and a PIGGY badge',
      'P1 ZapStand Kitty, an orange cat holding the screen and a PIGGY badge',
      'P1 ZapStand Bunny, a grey rabbit holding the screen and a PIGGY badge',
    ],
    specs: {
      board: 'Waveshare ESP32-S3 2inch Touch Display',
      displaySize: '2 inch',
      os: 'MicroPythonOS',
      material: 'Stand: PLA or PETG | Badges: PLA (multi-colour)',
      printing: 'Every piece is turned the way it prints. Only the body needs supports, at the top of the camera opening on its back: the files have support enforcers painted there, so in Bambu Studio turn supports on and choose the type tree (manual). Add rafts to secure the two buttons to the printer bed. The badges print flat, each colour its own part, with 0.2 mm layers; the README and assembly sheet in the download cover colours, settings and assembly.',
      extraHardware: [
        { label: 'M2 x8mm screws (Qty 4)', links: [
          { url: 'https://www.amazon.co.uk/dp/B00XP4UCBA', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B0FKTFTB44', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B00XP4UCBA', source: 'amazon.com' },
        ]},
      ],
    },
    creator: { name: 'Jake', url: 'https://njump.me/npub1a8us7vr738n7cvdxh0gdtnt5qzrk4qe3qklhmsrs45llq2k48agqjkrvn3' },
    licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    // One download per stand: a zip with the stand (plain 3MFs for any slicer, one per colour), its README, its
    // assembly sheet (PDF) and the SATOSHI and Lightning Piggy badges, made by the badge maker
    // project.
    downloads: [
      { label: 'Download Classic + badges', url: '/downloads/cases/P1 ZapStand_Classic.zip', edition: 'classic' },
      { label: 'Download Piggy + badges', url: '/downloads/cases/P1 ZapStand_Piggy.zip', edition: 'piggy' },
      { label: 'Download Kitty + badges', url: '/downloads/cases/P1 ZapStand_Kitty.zip', edition: 'kitty' },
      { label: 'Download Bunny + badges', url: '/downloads/cases/P1 ZapStand_Bunny.zip', edition: 'bunny' },
      { label: 'Download Lion + badges', url: '/downloads/cases/P1 ZapStand_Lion.zip', edition: 'lion' },
      { label: 'Download Dino + badges', url: '/downloads/cases/P1 ZapStand_Dino.zip', edition: 'dino' },
      { label: 'Download Penguin + badges', url: '/downloads/cases/P1 ZapStand_Penguin.zip', edition: 'penguin' },
      { label: 'Download Chicken + badges', url: '/downloads/cases/P1 ZapStand_Chicken.zip', edition: 'chicken' },
    ],
    // The same stand, board and badge slot in eight designs, as chips under the description: each
    // switches the pictures (its images, or else images/cases/zapstand-<id>-01..04.jpg, rendered by
    // the badge maker), the stand's download and the badge maker's stand. ?zapstand=<id> opens the
    // card on an edition; the Market has a card for each, linked that way.
    editions: [
      { id: 'classic', name: 'Classic', files: true, images: [
        '/images/cases/zapstand-lcd-01.png',
        '/images/cases/zapstand-lcd-02.png',
        '/images/cases/zapstand-lcd-03.png',
        '/images/cases/zapstand-lcd-04.png',
      ] },
      { id: 'piggy', name: 'Piggy', files: true },
      { id: 'kitty', name: 'Kitty', files: true },
      { id: 'bunny', name: 'Bunny', files: true },
      { id: 'lion', name: 'Lion', files: true },
      { id: 'dino', name: 'Dino', files: true },
      { id: 'penguin', name: 'Penguin', files: true },
      { id: 'chicken', name: 'Chicken', files: true },
    ],
  },
  {
    name: 'Genesis Piggy',
    published: '2026-03-01',
    anchor: 'p1-genesis-piggy',
    tag: 'ESP32-S3 2 inch',
    description: "Genesis Piggy is back with a fresh redesign, purpose-built for the Waveshare 2-inch touch LCD board. Same classic proportions, but with some key upgrades: a fully rotating head that can be positioned at any angle, a cleaner look with the cable routed behind the scenes, and easy button access from the piggy's rear.",
    images: [
      '/images/cases/genesispiggy-lcd-photo-04.jpeg',
      '/images/cases/genesispiggy-lcd-photo-01.jpeg',
      '/images/cases/genesispiggy-lcd-photo-03.jpeg',
      '/images/cases/genesispiggy-lcd-photo-02.jpeg',
    ],
    specs: {
      board: 'Waveshare ESP32-S3 2inch Touch Display',
      displaySize: '2 inch',
      os: 'MicroPythonOS',
      material: 'Body & Head: PLA or PETG | Buttons: PETG',
      printing: "Body: Screen face down. Add supports on the base plate. Head: Pig's face up. Add supports on the base plate.  Buttons: Print from PETG for extra strength. Add Rafts to secure the two buttons to the base plate during printing.",
      extraHardware: [
        { label: 'M2 x8mm screws (Qty 4)', links: [
          { url: 'https://www.amazon.co.uk/dp/B00XP4UCBA', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B0FKTFTB44', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B00XP4UCBA', source: 'amazon.com' },
        ]},
        { label: 'Compact USB-C 90° adapter (Qty 1)', links: [
          { url: 'https://www.aliexpress.com/item/1005007464640232.html', source: 'aliexpress.com' },
          { url: 'https://www.aliexpress.com/item/1005008012962967.html', source: 'aliexpress.com' },
        ]},
      ],
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    downloads: [
      { label: 'Download Model File', url: '/downloads/cases/lightningpiggy-v2-genesis.3mf' },
    ],
  },
  {
    name: 'ZapBox!',
    published: '2025-12-05',
    anchor: 'p1-zapbox',
    tag: 'ESP32-S3 2 inch',
    description: "The 'ZapBox!' pocket-size edition is engineered to be ultra-compact. Made from a single part and held together with four screws, it's perfect for travel. In fact, the team carries these very piggies on the road - an entire sounder of them fits neatly into a single backpack for workshops.",
    images: [
      '/images/cases/zapbox-lcd-photo-01.jpeg',
      '/images/cases/zapbox-lcd-02.png',
      '/images/cases/zapbox-lcd-03.png',
      '/images/cases/zapbox-lcd-04.png',
      '/images/cases/zapbox-lcd-05.png',
      '/images/cases/zapbox-lcd-06.png',
      '/images/cases/zapbox-lcd-07.png',
    ],
    specs: {
      board: 'Waveshare ESP32-S3 2inch Touch Display',
      displaySize: '2 inch',
      os: 'MicroPythonOS',
      material: 'PLA or PETG',
      printing: 'Camera face down. Add rafts to secure the two buttons to the printer bed.',
      screws: 'M2x8mm qty4',
      extraHardware: [
        { label: 'M2 x8mm screws (Qty 4)', links: [
          { url: 'https://www.amazon.co.uk/dp/B00XP4UCBA', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B0FKTFTB44', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B00XP4UCBA', source: 'amazon.com' },
        ]},
      ],
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    downloads: [
      { label: 'Download Model File', url: '/downloads/cases/lightningpiggy-v2-zapbox.3mf' },
    ],
  },
  {
    name: 'ZapaLoo',
    published: '2026-12-30',
    landscape: true,
    anchor: 'p1-zapaloo',
    tag: 'ESP32-S3 2 inch',
    description: "The 'ZapaLoo' is a little toilet that is a money box, with your Piggy's screen in its tank. Coins drop in through the slot in the lid. Push the lightning bolt on its side to flush, and the seat pops open. A smiling poo sits in the bowl and guards the savings.",
    // Renders of the print files with the app's own screen (sample payments)
    images: [
      '/images/cases/zapaloo-01.jpg',
      '/images/cases/zapaloo-02.jpg',
      '/images/cases/zapaloo-03.jpg',
      '/images/cases/zapaloo-04.jpg',
    ],
    imageAlts: [
      'Render of the P1 ZapaLoo, a white toilet with a yellow lightning bolt and the Lightning Piggy screen in its tank, next to a smiling poo',
      'Render of the P1 ZapaLoo with the seat up and the smiling poo looking out of the bowl',
      'Render of the back of the P1 ZapaLoo, with the camera opening, the USB-C cable and the lightning bolt',
      'Render of the P1 ZapaLoo taken apart: tank lid, screen module, flush handle, spring, button caps, hinge pins, seat, toilet and poo',
    ],
    specs: {
      board: 'Waveshare ESP32-S3 2inch Touch Display',
      displaySize: '2 inch',
      os: 'MicroPythonOS',
      material: 'PLA',
      printing: 'The biggest piece is 77 x 101 x 101 mm. Use a 0.4 mm nozzle, 0.2 mm layers, 2 walls and 15% infill. The flush handle and the four screw holes in the back of the screen module need supports, and the springs, button caps and hinge pins need a 3-layer raft. All of that is already set in the Bambu Lab H2C file, where the whole set takes about 6.5 hours and 140 g of PLA, with the poo in three colours. The other files open in any slicer.',
      notes: 'Put together, it measures 84 x 103 x 104 mm, and the slot takes coins up to 31 mm across. Use a USB-C cable with a 90 degree plug of the "up/down" kind: a "left/right" plug won\'t fit. The README in the download has the assembly steps.',
      extraHardware: [
        { label: 'M2 x8mm screws (Qty 4)', links: [
          { url: 'https://www.amazon.co.uk/dp/B00XP4UCBA', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B0FKTFTB44', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B00XP4UCBA', source: 'amazon.com' },
        ]},
      ],
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    // A zip: the toilet and the poo as plain 3MFs, the Bambu Lab H2C project, every piece as an STL
    // and a README with the settings, the USB-C plug and the assembly.
    downloads: [
      { label: 'Download ZapaLoo + poo', url: '/downloads/cases/P1 ZapaLoo.zip' },
    ],
  },
  {
    name: 'ZapBox!',
    published: '2026-09-27',
    anchor: 'zapbox-35',
    tag: 'ESP32-S3 3.5 inch',
    description: "The 'ZapBox!' for the Waveshare 3.5-inch touch display: the same single-part, four-screw pocket box scaled up for the larger screen, giving MicroPythonOS more room for the wallet display and QR codes while staying compact enough to travel.",
    // Renders of the print file with the display's real size and the app's own screen (sample payments)
    images: [
      '/images/cases/zapbox-35-01.jpg',
      '/images/cases/zapbox-35-02.jpg',
      '/images/cases/zapbox-35-03.jpg',
      '/images/cases/zapbox-35-04.jpg',
    ],
    imageAlts: [
      'Render of the P2 ZapBox! in pink, its 3.5-inch screen showing a balance, payments and a QR code',
      'Render of the back of the P2 ZapBox!, with the camera opening, four screws and two yellow lightning bolts',
      'Render of the P2 ZapBox! from the side, showing the three buttons and the USB-C port',
      'Render of the P2 ZapBox! taken apart: the display, the button strip and the case',
    ],
    specs: {
      board: 'Waveshare ESP32-S3 3.5inch Touch Display',
      displaySize: '3.5 inch',
      os: 'MicroPythonOS',
      material: 'PLA or PETG',
      printing: 'Sliced for a 0.4 mm nozzle at 0.16 mm layers. Three build plates: the box, the BOOT and RST buttons, and the Zap bolt inlays. Supports are enabled in the project file.',
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    downloads: [
      { label: 'Download Model File', url: '/downloads/cases/lightningpiggy-v2-zapbox-35.3mf' },
    ],
  },
  {
    name: 'ZapBox!',
    published: '2026-12-23',
    anchor: 'zapbox-43',
    tag: 'ESP32-P4 4.3 inch',
    description: "The 'ZapBox!' for the Waveshare 4.3-inch touch display, the biggest screen in the family, in the same four-screw box and only 15 mm deep. The camera looks out of the back, the speaker sits behind a grille in the middle, the microSD card slides in beside the buttons, and the board's power light glows through a lightning bolt.",
    // Renders of the print file with the display's real size and the app's own screen (sample payments)
    images: [
      '/images/cases/zapbox-43-01.jpg',
      '/images/cases/zapbox-43-02.jpg',
      '/images/cases/zapbox-43-03.jpg',
      '/images/cases/zapbox-43-04.jpg',
    ],
    imageAlts: [
      'Render of the P3 ZapBox! in pink, its 4.3-inch screen showing a balance, payments and a QR code',
      'Render of the back of the P3 ZapBox!, with the speaker grille, the camera opening, four screws and a yellow lightning bolt',
      'Render of the P3 ZapBox! from the side, showing the three buttons, the microSD slot and the two USB-C ports',
      'Render of the P3 ZapBox! taken apart: the display, the button strip and the case',
    ],
    specs: {
      board: 'Waveshare ESP32-P4-WIFI6-Touch-LCD-4.3',
      displaySize: '4.3 inch',
      os: 'MicroPythonOS',
      material: 'PLA or PETG',
      printing: 'Sliced for a 0.4 mm nozzle at 0.16 mm layers, in two colours. One build plate: the box, back down, with its Zap bolt inlay, and the button strip. The project file adds supports in the four screw recesses only: remove them before you put the screws in.',
      notes: "The camera opening fits the camera that comes with Waveshare's camera version of the board. The recess behind the grille holds a 26.2 mm square speaker. Use screws with a flat-bottomed head, not countersunk ones, and no longer than 7 mm, or they reach the screen.",
      extraHardware: [
        { label: 'M2.5 x 6mm socket cap screws (Qty 4)', links: [
          { url: 'https://www.accu.co.uk/metric-cap-head-screws/3804-SSCF-M2-5-6-A2', source: 'accu.co.uk' },
          { url: 'https://accu-components.com/us/metric-cap-head-screws/3804-SSCF-M2-5-6-A2', source: 'accu-components.com' },
        ]},
      ],
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
    downloads: [
      { label: 'Download Model File', url: '/downloads/cases/lightningpiggy-v2-zapbox-43.3mf' },
    ],
  },
  {
    name: 'ROBOTECHY',
    published: '2026-02-03',
    tag: 'ESP32-T5 2.13 inch',
    safety: ['solder', 'battery'] as Safety[],
    description: "Free range, grass fed, and wholesome, this little piggy is the most beautiful we've ever seen. Designed, printed, assembled and sold by enterprising young bitcoiners with a little help from the family.",
    images: [
      '/images/cases/robotechy-01.jpeg',
      '/images/cases/robotechy-02.jpeg',
      '/images/cases/robotechy-03.jpeg',
      '/images/cases/robotechy-04.jpeg',
      '/images/cases/robotechy-05.jpeg',
      '/images/cases/robotechy-06.jpeg',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch E-Paper Display',
      displaySize: '2.13 inch',
      os: 'Embedded',
      material: 'PLA or PETG',
      printing: 'Layer height 0.2mm, 4 perimeters (so the brass inserts grip well), 10% infill, PLA. Supports on the build plate only: remove them all afterwards, including from the screw holes. The project file has a colour change at 50.2mm. To assemble, melt the brass inserts in with a soldering iron, keeping them upright, then join the left and right halves with the M4 screws.',
      extraHardware: [
        { label: 'M4 x 50mm countersunk hex socket screws (Qty 2)', links: [
          { url: 'https://www.amazon.co.uk/dp/B071JGL964', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B071JGL964', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B071JGL964', source: 'amazon.com' },
        ]},
        { label: 'M4 x 6mm brass heat-set inserts, 6mm OD (Qty 2)', links: [
          { url: 'https://www.amazon.co.uk/dp/B09MCVW4GQ', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B0CX8VQYWM', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B0CB8MY18Z', source: 'amazon.com' },
        ]},
        { label: '2.5mm hex key (Qty 1)', links: [
          { url: 'https://www.amazon.co.uk/dp/B0C3BZVHNC', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B01ASVSO5S', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B0CCW37TS8', source: 'amazon.com' },
        ]},
        { label: 'Optional: 3.7V 1300mAh LiPo battery, size LP603759 (6 x 37 x 59mm), with a JST-PH 2.0 plug (Qty 1)' },
        { label: 'Optional, with the battery: 2-pin adapter cable, micro JST 1.25 female to JST-PH 2.0 male, to connect the battery to the board (Qty 1)' },
        { label: 'Optional: SW-520D tilt switch, soldered between pin 32 and 3V3 (Qty 1)', links: [
          { url: 'https://www.amazon.co.uk/dp/B07S7JBR4P', source: 'amazon.co.uk' },
          { url: 'https://www.amazon.de/-/en/dp/B07SK1CVMD', source: 'amazon.de' },
          { url: 'https://www.amazon.com/dp/B07S8HH6GC', source: 'amazon.com' },
        ]},
      ],
    },
    creator: { name: 'Isaac Weeks, Ben Weeks and family', url: 'https://njump.me/npub17dfg3tynlv39m0e9z8a0t558e7plet96xg9g4uu6q84caykq8jtqwdy09f' },
    licence: { name: 'WTFPL', url: 'https://www.wtfpl.net/' },
    downloads: [
      { label: 'Download Model File', url: '/downloads/cases/lightningpiggy-v1-robotechy.3mf' },
      { label: 'Ready Printed', url: 'https://www.robotechy.com/' },
    ],
  },
  {
    name: 'Genesis Piggy',
    published: '2024-04-28',
    anchor: 'classic-genesis-piggy',
    tag: 'ESP32-T5 2.13 inch',
    description: "BlackCoffee's original cardboard pig has been reimagined in filament and can now be printed as easily, and cheaply, as fiat money. This is a draft design so expect some tweaks and please do share any ideas you may have to improve it.",
    images: [
      '/images/cases/genesispiggy-classic-01.jpeg',
      '/images/cases/genesispiggy-classic-02.jpeg',
      '/images/cases/genesispiggy-classic-03.jpeg',
      '/images/cases/genesispiggy-classic-04.jpeg',
      '/images/cases/genesispiggy-classic-05.jpeg',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch E-Paper Display',
      displaySize: '2.13 inch',
      os: 'Embedded',
      material: 'PLA or PETG',
      printing: 'Print back down (trotters up). Add supports for everything except the tail. Remove all support materials from around where the board sits.',
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    downloads: [
      { label: 'Download Model File', url: 'https://github.com/LightningPiggy/cases/tree/main/GenesisPiggy' },
    ],
  },
  {
    name: 'ZapBox!',
    published: '2024-04-04',
    anchor: 'classic-zapbox',
    tag: 'ESP32-T5 2.13 inch',
    description: "The \"ZapBox!\" edition has been created to be as compact as possible, while maintaining easy access to the charging port and buttons. It's constructed from two parts, the main case and lid. No screws are necessary, everything fits together nice and snug, like a pig in a blanket.",
    images: [
      '/images/cases/zapbox-epaper-01.jpeg',
      '/images/cases/zapbox-epaper-02.jpeg',
      '/images/cases/zapbox-epaper-03.jpeg',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch E-Paper Display',
      displaySize: '2.13 inch',
      os: 'Embedded',
      material: 'PLA or PETG',
      printing: 'Add supports to the charging port and buttons slot. Ensure no supports interfere with the four lid/case fixing points.',
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    downloads: [
      { label: 'Download Model File', url: '/downloads/cases/lightningpiggy-v1-zapbox.3mf' },
    ],
  },
  {
    name: 'MineLightningPiggy',
    published: '2024-04-04',
    tag: 'ESP32-T5 2.13 inch',
    description: 'This amazing piggy has been designed by super talented 11-year old "Mixter the Boyster" who loves Minecraft and 3D printing.',
    images: [
      '/images/cases/minepiggy-01.jpg',
      '/images/cases/minepiggy-02.jpg',
      '/images/cases/minepiggy-03.jpg',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch E-Paper Display',
      displaySize: '2.13 inch',
      os: 'Embedded',
      material: 'PLA or PETG',
      printing: '10% infill. Tree supports. Adhesion enabled.',
      paint: 'Gold Rub\'n\'buff paint.',
    },
    creator: { name: 'Mikkel the Boyster' },
    licence: { name: 'CC BY', url: 'https://creativecommons.org/licenses/by/4.0/' },
    downloads: [
      { label: 'Pig (Thingiverse)', url: 'https://www.thingiverse.com/thing:4377817/files' },
      { label: 'Bitcoin Logo (Cults3D)', url: 'https://cults3d.com/en/3d-model/art/bitcoin-gomarebasa' },
      { label: 'Case (Thingiverse)', url: 'https://www.thingiverse.com/thing:4543101/files' },
    ],
  },
  {
    name: 'LightningPiggy Block Lamp',
    published: '2024-04-04',
    tag: 'ESP32-T5 2.13 inch',
    safety: ['battery'] as Safety[],
    description: "Shining a light on sound money: This Minecraft-inspired savings lamp, a first of its kind, was ingeniously crafted by Silexperience and his son. The project was sparked by a curious question: \"Can bitcoin be in a piggy bank?\" This led to integrating a Lightning Piggy device inside a block shaped lamp.",
    images: [
      '/images/cases/blocklamp-01.jpg',
      '/images/cases/blocklamp-02.jpg',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch E-Paper Display',
      displaySize: '2.13 inch',
      os: 'Embedded',
      material: 'PLA or PETG',
      printing: 'No support needed except for the main cube. 20% filling, supports 5% (cube only).',
      notes: 'Power is provided using a 1,800 mAh lithium battery connected directly to the T5\'s USB port. The LED strip and the Lilygo are independent.',
    },
    creator: { name: 'Silexperience', url: 'https://njump.me/npub1zn99rseq50npesxs0zh0m396h9anz9h8u7ju5vc44c3n5m7ptuws8k7lrh' },
    licence: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    downloads: [
      { label: 'BASE2.stl', url: '/files/cases/block-lamp/BASE2.stl' },
      { label: 'DOme.stl', url: '/files/cases/block-lamp/DOme.stl' },
      { label: 'Embase.stl', url: '/files/cases/block-lamp/Embase.stl' },
      { label: 'interieur.stl', url: '/files/cases/block-lamp/interieur.stl' },
      { label: 'Superieur.stl', url: '/files/cases/block-lamp/Superieur.stl' },
      { label: 'Supportbertical.stl', url: '/files/cases/block-lamp/Supportbertical.stl' },
    ],
  },
  {
    name: 'LegoBlock',
    published: '2024-04-04',
    tag: 'ESP32-T5 2.13 inch',
    alsoFits: ['ESP32-T5 2.66 inch'],
    tagLabel: 'ESP32-T5 2.13 and 2.66 inch',
    description: 'A compact Lego-inspired block case for the Lightning Piggy.',
    images: [
      '/images/cases/legoblock-01.jpeg',
      '/images/cases/legoblock-02.jpeg',
      '/images/cases/legoblock-03.jpeg',
      '/images/cases/legoblock-04.jpeg',
    ],
    imageAlts: [
      undefined,
      undefined,
      'The 2.66 inch LegoBlock case in a wall of orange and white bricks, its e-paper screen showing a balance, payments and a QR code',
      'The back of the 2.66 inch LegoBlock case in its brick wall, open to show the board inside',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch or 2.66inch E-Paper Display',
      displaySize: '2.13 and 2.66 inch',
      os: 'Embedded',
      material: 'PLA or PETG',
      printing: 'Add supports to the charging port and buttons slot, and on the 2.66 inch case also to the tabs at the back.',
    },
    creator: { name: 'Richard', url: 'https://njump.me/npub1dwekunm9w9agazkwcq88ymxmj0j3qgxcu4mwfqnjqvyusa9cuxrs0wsqel' },
    licence: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    downloads: [
      { label: 'LegoBlock 2.13 inch (.3mf)', url: '/files/cases/legoblock/LegoBlock.3mf' },
      { label: 'LegoBlock 2.13 inch (.stl)', url: '/files/cases/legoblock/LegoBlock.stl' },
      { label: 'LegoBlock 2.66 inch (.3mf)', url: '/files/cases/legoblock/LegoBlock-2.66-inch.3mf' },
    ],
  },
  {
    name: 'LaserEngraved Piggy',
    published: '2024-04-04',
    tag: 'ESP32-T5 2.13 inch',
    safety: ['laser'] as Safety[],
    description: 'A laser-cut plywood piggy designed and built with the help of two 11-year-old makers.',
    images: [
      '/images/cases/laserengraved-photo-01.jpeg',
      '/images/cases/laserengraved-photo-02.jpeg',
      '/images/cases/laserengraved-01.png',
      '/images/cases/laserengraved-02.jpeg',
    ],
    specs: {
      board: 'LILYGO ESP32-T5 V2.3.1 2.13inch E-Paper Display',
      displaySize: '2.13 inch',
      os: 'Embedded',
      material: 'Plywood',
      software: 'Lightburn',
    },
    creator: { name: 'lonerookie & two 11-year-old helpers' },
    licence: { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
    downloads: [
      { label: 'Download Model File', url: 'https://github.com/LightningPiggy/cases/tree/main/Lasercut%20Piggy%20for%202.13%20inch%20ePaper' },
    ],
  },
];

export const cases = newestFirst<any>(allCases);

// Generation is derived from the board: Classic = T5 e-paper, P1 = S3 2 inch,
// P2 = S3 3.5 inch, P3 = P4 4.3 inch. It prefixes each title and is the top filter row.
export const GENERATION = { 'ESP32-T5 2.13 inch': 'Classic', 'ESP32-S3 2 inch': 'P1', 'ESP32-S3 3.5 inch': 'P2', 'ESP32-P4 4.3 inch': 'P3' };
export const generationOf = (c) => GENERATION[c.tag] || 'Other';
// Every board a case fits, for the Cases page's Board filter: its `tag`, plus `alsoFits` for a case
// that comes in versions for other boards too. `tag` alone decides its generation.
export const boardsOf = (c): string[] => [c.tag, ...(c.alsoFits ?? [])];
// The board shown on a card: `tag`, or `tagLabel` for a case that fits more than one.
export const tagLabelOf = (c): string => c.tagLabel ?? c.tag;
export const titleOf = (c) => `${generationOf(c)} ${c.name}`;
// Headings used to get their anchor from the title text at runtime. Adding the
// generation prefix would change those slugs, so cards without a pinned anchor
// keep the slug of their plain name (e.g. #robotechy keeps working).
export const slugOf = (t) => t.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-{2,}/g, '-').replace(/^-+|-+$/g, '');
// The heading's id on the Cases page, for links to a case.
export const anchorOf = (c) => c.anchor || slugOf(c.name);
// The whole card's id: the Market links here, so a visitor lands on the pictures, above the heading.
export const cardIdOf = (c) => `${anchorOf(c)}-card`;

// A card's editions (the ZapStand's designs): an edition's title and its pictures.
export const editionTitleOf = (c, e) => `${titleOf(c)} · ${e.name}`;
export const editionImagesOf = (e): string[] => e.images ?? [1, 2, 3, 4].map((n) => `/images/cases/zapstand-${e.id}-0${n}.jpg`);

// The Market's cards: one per case, or one per edition on a case with editions, each linking to
// its entry on the Cases page (opened on that edition).
export const shelfCards = cases.flatMap((c) => c.editions
  ? c.editions.map((e) => ({
      c, edition: e.id, title: editionTitleOf(c, e), picture: editionImagesOf(e)[0], alt: undefined,
      href: `/build/cases/?zapstand=${e.id}#${cardIdOf(c)}`,
    }))
  : [{ c, edition: undefined, title: titleOf(c), picture: c.images[0], alt: c.imageAlts?.[0], href: `/build/cases/#${cardIdOf(c)}` }]);
