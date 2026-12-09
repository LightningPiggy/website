// The small WebP of a case picture that the Market's cases shelf shows: made by
// scripts/case-thumbs.mjs next to the original, as <picture>-720.webp.
export const thumbOf = (picture: string) => picture.replace(/\.[a-z0-9]+$/i, '-720.webp');
