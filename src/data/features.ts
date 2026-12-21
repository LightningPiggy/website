// The full Lightning Piggy feature list, shown on /features/.
// Checked against the LightningPiggyApp (MicroPythonOS) and lightning-piggy
// (Arduino, Classic) code in December 2026. Keep it in step with the feature
// tiles on the homepage (src/components/landing/FeatureGrid.astro).

export interface Feature {
  title: string;
  body: string;
}

// Everything Lightning Piggy p1 (MicroPythonOS) does. The Classic piggy shares
// the basics; how it differs is in `classicDifferences` below.
export const allPiggies: Feature[] = [
  { title: 'Lightning native', body: 'Instant, low-cost, permissionless bitcoin payments over Lightning.' },
  { title: 'Track savings', body: 'See your sats balance, recent transactions and payment messages, including zap comments and emoji.' },
  { title: 'Receive bitcoin', body: 'An easy onscreen QR code to share. Tap it to show it full screen.' },
  { title: 'Live updates', body: 'New payments appear the moment they arrive.' },
  { title: 'Colour touchscreen boards', body: '2", 3.5" and 4.3", all with touch. The app also runs on other MicroPythonOS devices.' },
  { title: 'Celebrations', body: 'Confetti, a count-up balance and the Bitcoin head burst when sats arrive. Pick from 5 payment sounds on the 3.5" and 4.3" boards (the 2" has no speaker).' },
  { title: 'Hero characters', body: '25 heroes, including Kiki, Rufus, Toby and Ubel Owl, or your own picture from the SD card or camera.' },
  { title: 'Choose your wallet', body: 'LNbits, Nostr Wallet Connect (Alby, coinos, Primal) or your own node. There are no keys on the device.' },
  { title: 'Cold storage monitoring', body: 'A watch-only on-chain balance from an xpub or a single address, with a fresh receive address after each payment.' },
  { title: 'Two wallets', body: 'Switch between Lightning and on-chain with one tap or the Boot button.' },
  { title: 'Auto move to on-chain', body: 'Sweep savings to cold storage.' },
  { title: 'Make it yours', body: '6 balance units (sats to BTC), a light or dark theme, and a screen lock.' },
  { title: 'Easy setup', body: 'A browser-based web installer, then scan your wallet QR codes with the camera.' },
  { title: 'Over-the-air updates', body: 'New app and firmware versions install with no re-flashing.' },
  { title: 'Hidden game', body: 'Triple-tap the ⚡ to play Lightning Piggy Jump.' },
  { title: 'Battery or USB', body: 'Runs on USB, or add an optional LiPo battery.' },
  { title: 'Open source and STEMM', body: 'Customise the MicroPython code, an easy first language for smart savers.' },
  { title: 'DIY enclosures', body: 'Card, cardboard, LEGO, repurposed objects, or a 3D-printed or laser-cut housing.' },
  { title: 'Community powered', body: 'Backed by a thriving community of builders, young and old.' },
];

export const classicDifferences: Feature[] = [
  { title: 'E-paper display', body: 'A 2.13" or 2.66" LilyGo T5 board. The balance stays on screen even with the power off.' },
  { title: 'Ultra low power', body: 'Sleeps between checks and lasts for months on a charge.' },
  { title: 'Set your refresh', body: 'Choose how often it wakes, and see the battery % and last update time.' },
  { title: 'Fiat value display', body: 'Shows the balance in your local currency.' },
  { title: 'Shake-to-wake', body: 'Add a ball switch and give it a shake to check for payments. The side button does the same.' },
  { title: 'Boot wisdom', body: 'A quote at start-up in 6 languages.' },
  { title: 'Arduino code', body: 'Written in Arduino instead of MicroPython.' },
  { title: 'LNbits or NWC only', body: 'Balance Bias lets you add your cold storage sats by hand.' },
  { title: 'No touch, sound, animations or heroes', body: 'No over-the-air updates either: it shows "UPD!" when a new version is out.' },
];
