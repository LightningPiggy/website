// /llms.txt: a short guide to the site for AI assistants and agents, in the
// format of https://llmstxt.org (Markdown: one H1, a quote, notes, then H2
// lists of links). The boards, shops, news and profiles come from the same
// data as the pages; the notes are written here, so keep them in step with the
// build guides. BaseLayout links to it from every page's <head>.
import { getCollection } from 'astro:content';
import { boardSeries } from '../data/boards';
import { socialLinks } from '../data/social';
import vendorsData from '../data/vendors.json';
import { SITE_URL } from '../lib/structuredData';

const GITHUB = 'https://github.com/LightningPiggy';
const GUIDES = 'https://raw.githubusercontent.com/LightningPiggy/website/main/src/content/guides';
// The key behind _@lightningpiggy.com in /.well-known/nostr.json
const NPUB = 'npub1y2qcaseaspuwvjtyk4suswdhgselydc42ttlt0t2kzhnykne7s5swvaffq';

const page = (path: string) => new URL(path, SITE_URL).href;
const link = (name: string, url: string, note = '') => `- [${name}](${page(url)})${note && `: ${note}`}`;

const pSeries = boardSeries['p-series'].boards.map((b) => `${b.name} (${b.facts.Screen})`).join(', ');
const pIds = boardSeries['p-series'].boards.map((b) => `\`?board=${b.id}\``).join(', ');
const classicIds = boardSeries.classic.boards.map((b) => `\`?board=${b.id}\``).join(', ');

// Name, place and shipping only: the shops' own descriptions are their words.
const SHOP_TYPES: Record<string, string> = { online: 'online', physical: 'physical shops', both: 'online and physical shop' };
const shipping = (regions: string[]) => (regions.includes('Worldwide') ? 'ships worldwide' : regions.length ? `ships to ${regions.join(', ')}` : '');
const shops = vendorsData.vendors.map((v) => link(v.name, v.url,
  [v.country, SHOP_TYPES[v.shopType], shipping(v.shippingRegions)].filter(Boolean).join(', ')));

export async function GET() {
  // Newest first, as on /news/ (a post without a description is only kept for its old address)
  const news = (await getCollection('news'))
    .filter((p) => p.data.description)
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf() || b.data.slug.localeCompare(a.data.slug))
    .slice(0, 5)
    .map((p) => link(p.data.seoTitle || p.data.title, `/news/${p.data.slug}/`, p.data.pubDate.toISOString().slice(0, 10)));

  const text = `# Lightning Piggy

> Lightning Piggy is an open source electronic piggy bank for families. Its screen shows a bitcoin balance in satoshis, the latest payments with their messages, and a QR code for receiving more over the Lightning Network. Build one yourself or buy one ready-made.

It's made by volunteers, and there's no subscription.

### Good to know

- A Lightning Piggy holds no bitcoin and no keys. It shows the balance of a wallet that its owner connects, over Nostr Wallet Connect (NWC) or LNbits. The P Series can also watch an on-chain balance. Lightning Piggy never holds anyone's funds.
- There are two kinds, with different boards, firmware and cases:
  - **P Series** (recommended): colour touchscreens on Waveshare boards, running the Lightning Piggy app on MicroPythonOS. Sizes: ${pSeries}.
  - **Classic**: e-paper screens on LILYGO T5 boards, running Arduino firmware. The 2.13 inch board is recommended; the 2.66 inch one is no longer made.
- The Lightning Piggy Family App is something else: a phone app for iPhone and Android, in open beta. It isn't on the App Store or Google Play yet.
- The name is two words, "Lightning Piggy".

### When you help someone build or set up a piggy

- Ask which board they have first. Each guide page holds the steps for all of its boards and shows only the chosen one's, so the page's plain text mixes them. In the Markdown sources below, \`data-for="…"\` marks the parts for one board.
- To open a guide on a board, add ${pIds} to the P Series guide's address, or ${classicIds} to the Classic one's.
- Never ask anyone for their recovery words (seed phrase) or private keys. Setting up a piggy never needs them, and they should never go into a piggy or a chat.
- A piggy only needs to see payments and receive. Use an NWC link without permission to send, or an LNbits invoice/read key. Both are private: tell people not to paste them into a chat, including yours.
- Installing works in the browser, on a computer with Chrome, Edge, Brave or Opera.
- On a P3, check the chip version with the board checker before installing: there are two versions of the firmware.
- For a new Classic 2.13 inch board, choose the DEPG0213BN screen. With the GDEM0213B74 screen it stays blank.
- The 2.66 inch board needs LILYGO's T-U2T adapter to install the firmware.
- Before connecting a battery, check that its red wire goes to the board's "+". Batteries aren't all wired the same way, and the "+" is on opposite sides on the two Classic boards. The wrong way round is a fire risk.
- Piggies and their cases have small parts: keep them away from children under 4.

## Build a piggy

${[
    link('Build your own', '/build/', 'the two kinds compared, with guides, tools and help'),
    link('P Series build guide', '/build/p-series/', 'parts, wallet, installing, Wi-Fi and cases for the P1, P2 and P3'),
    link('Classic build guide', '/build/classic/', 'the same for the 2.13 and 2.66 inch e-paper boards'),
    link('Features', '/features/', 'everything a piggy can do, and how the Classic differs'),
    link('Cases', '/build/cases/', 'designs to 3D print, laser-cut or make from cardboard; some files are free, others unlock with a small bitcoin payment'),
    link('File Factory', '/build/file-factory/', 'every design in one place: the piggy cases above and files for other projects, such as Alby\'s Goldfish; each says which device it fits'),
    link('ZapStand badge maker', '/build/badge-maker/', 'a free name or logo badge for the ZapStand case'),
    link('LNbits setup guide', '/build/lnbits/', 'hosting options and step-by-step setup'),
  ].join('\n')}

## Guides as Markdown

The same guides without the page around them. The wallet step is shared by both.

${[
    link('P Series guide source', `${GUIDES}/build2/index.md`),
    link('Classic guide source', `${GUIDES}/build/index.md`),
    link('Wallet step source', `${GUIDES}/wallet/index.md`, 'the wallets to choose from, and who holds the keys in each'),
    link('LNbits guide source', `${GUIDES}/lnbits/index.md`),
  ].join('\n')}

## Get help

${[
    link('Troubleshooting', '/help/troubleshooting/', 'installing, Wi-Fi, wallets, QR codes and batteries'),
    link('FAQs', '/help/faqs/', 'where the bitcoin is stored, custody and why Lightning comes first'),
    link('Board checker and serial monitor', '/help/serial-monitor/', 'shows a P Series board\'s chip and which firmware it needs, and reads its log'),
    link('Telegram group', 'https://t.me/LightningPiggy', 'questions answered by the community'),
  ].join('\n')}

## Buy one

Not every shop below sells ready-made piggies all the time. Prices and stock change, so check the shop itself.

${[link('Market', '/market/', 'products and shops, live from Nostr'), ...shops].join('\n')}

## Learn and play

${[
    link('Resources for educators', '/community/educators/', 'a free activity book in four languages, and workshop plans'),
    link('Lightning Piggy Quests', '/quests/', '31 free quests about saving, sats and Bitcoin, for ages 6 to 14'),
    link('Piggy Pips', '/pips/', 'a hands-on workshop that shows how Bitcoin seed phrases are made, with safety rules'),
    link('Smart Savers', '/community/bitcoinkids/', 'hand-picked education hubs, games and colouring pages about money and Bitcoin'),
    link('Family App', '/app/', 'the phone app, with links to both betas'),
    link('Treasure hunt', '/treasure-hunt/', 'a live map of hidden Piglets that can hold real sats'),
  ].join('\n')}

## Source code

${[
    link('LightningPiggyApp', `${GITHUB}/LightningPiggyApp`, 'the P Series app (MicroPython)'),
    link('lightning-piggy', `${GITHUB}/lightning-piggy`, 'the Classic firmware (Arduino)'),
    link('lightning-piggy-mobile', `${GITHUB}/lightning-piggy-mobile`, 'the Family App'),
    link('cases', `${GITHUB}/cases`, 'case designs'),
    link('website', `${GITHUB}/website`, 'this site'),
    link('MicroPythonOS', 'https://micropythonos.com/', 'the operating system under the P Series app'),
  ].join('\n')}

## News

${[...news, link('All news', '/news/'), link('RSS feed', '/rss.xml')].join('\n')}

## About and contact

${[
    link('About', '/about/', 'why Lightning Piggy exists'),
    link('Community', '/community/', 'share a build, run a workshop or help out'),
    link('Donate', '/donate/', 'bitcoin on-chain or over Lightning'),
    link('oink@lightningpiggy.com', 'mailto:oink@lightningpiggy.com', 'email, and also our Lightning address for donations'),
    ...socialLinks.filter((s) => s.label !== 'Telegram').map((s) => link(s.label, s.href, s.label === 'Nostr' ? NPUB : '')),
  ].join('\n')}

## Optional

${[
    link('Brand guidelines', '/community/branding/', 'the name, logos and colours'),
    link('Terms and conditions', '/terms/'),
    link('Privacy policy', '/privacy/'),
    link('Sitemap', '/sitemap-index.xml', 'every page'),
  ].join('\n')}
`;

  return new Response(text, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
