// What the board checker (src/components/build/BoardCheck.astro) tells people about their chip.
// The names match the builds on https://install.micropythonos.com/: MicroPythonOS has one build
// for ESP32-P4 revisions v0.x and v1.x and another for v3.x, and a board keeps restarting with
// the wrong one. Never guess for a revision that isn't on that page.

/** @param {string} description The chip as esptool-js names it, such as "ESP32-P4 (revision v1.3)" */
export function boardAdvice(description) {
  const [, major, minor] = description.match(/revision v(\d+)\.(\d+)/) ?? [];
  const revision = major === undefined ? '' : `v${major}.${minor}`;

  if (/ESP32-P4/.test(description)) {
    const range = { 0: 'v0.x and v1.x', 1: 'v0.x and v1.x', 3: 'v3.x' }[major];
    return {
      chip: 'ESP32-P4',
      revision,
      board: 'This is the chip in the P3.',
      build: range ? `ESP32-P4 devices, for chip revision${major === '3' ? '' : 's'} ${range}` : '',
    };
  }
  if (/ESP32-S3/.test(description)) {
    return {
      chip: 'ESP32-S3',
      revision,
      board: 'This is the chip in the P1 and P2.',
      build: 'ESP32-S3 devices',
    };
  }
  return {
    chip: description.replace(/\s*\(.*$/, ''),
    revision,
    board: "This isn't the chip in a P1, P2 or P3.",
    build: '',
  };
}
