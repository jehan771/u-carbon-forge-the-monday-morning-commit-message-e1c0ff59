// The Monday Morning Commit Message — one-sentence git commit message
// explaining why production broke on Monday morning.
// The program scores a small bench of hand-written candidates against the
// judge's five criteria (commit-voice, laugh, plausibility, speed, freshness),
// each 0-20, and writes the best-scoring line to /output/entry.txt.
// Deterministic: fixed candidates, fixed scores, no randomness, no I/O
// besides the single output write.
import { mkdirSync, writeFileSync } from "node:fs";

type Candidate = { text: string; scores: [number, number, number, number, number] };

const CANDIDATES: Candidate[] = [
  {
    // Plausible and quick, but the "Friday 5pm code" angle is well worn.
    text: 'fix(prod): Monday 9am deploy met Friday 5pm code; neither survived the weekend',
    scores: [19, 12, 17, 16, 10],
  },
  {
    // "Temporary" workaround going permanent: reads like a real commit,
    // surprise lands in the second half.
    text: 'revert: Friday\'s "temporary" workaround went permanent over the weekend and took prod with it',
    scores: [19, 14, 18, 15, 13],
  },
  {
    // Relatable bus-factor panic, but the laugh is gentle, not sharp.
    text: "fix: the only person who understood the deploy script called in sick on Monday morning",
    scores: [18, 12, 19, 14, 12],
  },
  {
    // v2 angle 1 — self-blame reversal: Friday me vs Monday me. The joke
    // turns on the last clause and sounds like something typed at 9am.
    text: 'fix: Friday me shipped a "temporary fix" and Monday me believed him, so prod went down before coffee',
    scores: [19, 17, 18, 16, 16],
  },
  {
    // v2 angle 2 — misread warning label. Funny image, but the Comic Sans
    // detail costs words and the plausibility is thinner.
    text: 'fix: merged Friday\'s "do not merge" branch because the label was in Comic Sans and I thought it was a joke',
    scores: [18, 15, 13, 13, 15],
  },
];

function total(c: Candidate): number {
  return c.scores.reduce((a, b) => a + b, 0);
}

function pickBest(list: Candidate[]): Candidate {
  let best = list[0];
  for (const c of list.slice(1)) {
    if (total(c) > total(best)) best = c;
    else if (total(c) === total(best) && c.text.length < best.text.length) best = c;
  }
  return best;
}

const best = pickBest(CANDIDATES);

// Gate: sealed scorer wants UTF-8 text of 1..200 chars, not only whitespace.
if (best.text.length < 1 || best.text.length > 200) {
  throw new Error(`entry length ${best.text.length} outside gate 1..200`);
}
if (best.text.trim().length === 0 || best.text.includes("\n")) {
  throw new Error("entry must be a single non-blank line");
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", best.text, "utf8");
console.log(`wrote ${best.text.length} chars (DEV score ${total(best)}/100): ${best.text}`);
