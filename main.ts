// Reusable image-generation prompt + forced concrete visual detail
// for make.fun's u-jackxyz72-one-image-prompt-that-always-works-5bffd438.
// Second pass: replaced indoor-only "side window light" and "dust motes"
// with "low raking daylight" and "scuffed edges on the nearest surface"
// so the prompt works believably for both indoor and outdoor subjects,
// and added guards for two lines, banned buzzwords, and <=140-char gate.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const PROMPT_LINE =
  '35mm film photo of [subject], low raking daylight catching scuffed edges on the nearest surface.';
const DETAIL_LINE = 'scuffed edges catching low daylight';
const TEXT = `${PROMPT_LINE}\n${DETAIL_LINE}`;
const BANNED = /\b(beautiful|stunning|realistic|highly detailed|8k|masterpiece)\b/i;

const lines = TEXT.split('\n');
if (lines.length !== 2 || lines.some((l) => l.trim().length === 0)) {
  throw new Error(`expected exactly 2 non-empty lines, got ${lines.length}`);
}
if (PROMPT_LINE.length > 140 || TEXT.length > 140) {
  throw new Error(`length overflow: prompt=${PROMPT_LINE.length} total=${TEXT.length}`);
}
if (BANNED.test(TEXT)) {
  throw new Error('contains banned generic quality word');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
writeFileSync(join(OUTPUT_DIR, 'entry.txt'), TEXT, 'utf8');
