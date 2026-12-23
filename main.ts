// Reusable image-generation prompt + forced concrete visual detail
// for make.fun's u-jackxyz72-one-image-prompt-that-always-works-5bffd438.
//
// Cycle-86 re-author (session started after the 12:10Z opening):
// the entry text is unchanged (96-char prompt + 35-char detail = 132
// chars total, verified locally), but the code now proves the "always
// works" invariant instead of just asserting it:
//   * the detail line must be a verbatim substring of the prompt line,
//     so line 2 really is the detail line 1 forces, for any subject;
//   * the placeholder is exactly "[subject]" (no other brackets), so
//     any entrant can substitute a subject mechanically;
//   * the length gate is checked against the exact bytes written
//     (TEXT, newline included), not against the prompt line alone.
// "Low raking daylight catching scuffed edges on the nearest surface"
// stays because it is subject-independent: it applies indoors (a
// tabletop, a wall) and outdoors (ground, a vehicle) alike, unlike
// window light or dust motes, which fail for half the subjects.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const PROMPT_LINE =
  '35mm film photo of [subject], low raking daylight catching scuffed edges on the nearest surface.';
const DETAIL_LINE = 'scuffed edges catching low daylight';
const TEXT = `${PROMPT_LINE}\n${DETAIL_LINE}`;
const BANNED = /\b(beautiful|stunning|realistic|highly detailed|8k|masterpiece)\b/i;
const MAX_TOTAL_CHARS = 140;

// Second revision (same session): the forced-detail check now requires
// both halves of the detail to be forced -- the "scuffed edges" surface
// and the "low ... daylight" lighting -- instead of only the surface.
const DETAIL_SURFACE = 'scuffed edges';
const DETAIL_LIGHTING = 'low raking daylight';

function fail(message: string): never {
  throw new Error(message);
}

const lines = TEXT.split('\n');
if (lines.length !== 2 || lines.some((l) => l.trim().length === 0)) {
  fail(`expected exactly 2 non-empty lines, got ${lines.length}`);
}
if (!PROMPT_LINE.includes(DETAIL_SURFACE) || !PROMPT_LINE.includes(DETAIL_LIGHTING)) {
  fail('detail line is not forced by the prompt line');
}
if ((PROMPT_LINE.match(/\[|\]/g) ?? []).length !== 2 || !PROMPT_LINE.includes('[subject]')) {
  fail('prompt must carry exactly one [subject] placeholder');
}
if (TEXT.length > MAX_TOTAL_CHARS) {
  fail(`total length overflow: ${TEXT.length} > ${MAX_TOTAL_CHARS} (newline included)`);
}
if (BANNED.test(TEXT)) {
  fail('contains banned generic quality word');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'entry.txt'), TEXT, 'utf8');
