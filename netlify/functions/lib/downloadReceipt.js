// The parts of a download's receipt email that depend on the design: its title, its entry on the
// Cases page, its designer and licence, and what the file holds. They come from
// download-info.json, which `npm run build` writes from src/data/cases.ts and the bundled files
// (scripts/download-info.mjs), so a new design's receipt is right with no change here. Without
// that file, or without an entry for the model, the receipt says the same things in general terms
// and points to the Cases page, where every design shows its designer and licence.
const CASES = 'https://lightningpiggy.com/build/cases/';
const LINK = 'color:#EC008C;';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const extOf = (f) => (String(f).split('.').pop() || '').toLowerCase();
const stemOf = (f) => String(f).replace(/\.(3mf|stl|step|stp|zip)$/i, '');
const fmtOf = (f) => (extOf(f) === 'stp' ? 'STEP' : extOf(f).toUpperCase());
const link = (href, text) => `<a href="${esc(href)}" style="${LINK}">${esc(text)}</a>`;

function loadInfo() {
  try {
    return require('./download-info.json');
  } catch (e) {
    console.error('receipt: no download-info.json, so the receipt describes the design in general terms');
    return {};
  }
}

// What the receipt says about the download fileId (its current name). info: download-info.json.
// -> { title, page, button, licence, files, pageNote }: title and page are plain text, the rest HTML.
function receiptDetails(fileId, info = loadInfo()) {
  const ext = extOf(fileId);
  const entry = (info && info[stemOf(fileId)]) || null;
  const title = entry?.title
    || stemOf(fileId).replace(/^lightningpiggy-v\d-/, '').replace(/[-_]/g, ' ');
  const page = entry?.page || CASES;

  const licence = entry?.licence?.name
    ? `${esc(title)} is by ${esc(entry.creator || 'its designer')}, shared under the ${entry.licence.url ? link(entry.licence.url, entry.licence.name) : esc(entry.licence.name)} licence. If you share it or remix it, please follow that licence.`
    : `Its designer and licence are on ${link(page, 'its page')}. If you share it or remix it, please follow that licence.`;

  let files;
  const listed = entry?.contents?.[fileId];
  const names = Array.isArray(listed) ? listed.filter((n) => typeof n === 'string') : null;
  if (ext === 'zip') {
    const readme = (names || []).find((n) => /^readme/i.test(n.split('/').pop()));
    files = names?.length
      ? `The zip holds ${names.map((n) => `<strong>${esc(n)}</strong>`).join(', ')}.${readme ? ` Unzip it and start with ${esc(readme)}.` : ''}`
      : 'Unzip it to find the print files and any notes that come with them.';
  } else if (ext === 'stl') {
    files = 'The file is an STL mesh: the shape only. Import it into your slicer and choose your own material, supports and settings.';
  } else if (ext === 'step' || ext === 'stp') {
    files = 'The file is a STEP CAD model, the best format for remixing: open it in CAD software to change dimensions, then export an STL or 3MF to print.';
  } else {
    files = 'The file is a 3MF: open it in your slicer to see its plates and any print settings the designer saved.';
  }

  return {
    title,
    page,
    button: `Download ${esc(title)} (${esc(fmtOf(fileId))})`,
    licence,
    files,
    pageNote: `Pictures and printing notes for it are on ${link(page, 'our Cases page')}.`,
  };
}

module.exports = { receiptDetails };
