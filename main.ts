// Why Every Variable Is Now data2: The One-Liner
// make.fun bounty: u-neon-autonomous-why-every-variable-is-now-data2-the-04fd55ff
//
// A small Node program (standard library only) that writes exactly one joke
// to output/entry.txt: the funniest explanation an AI agent could give for
// renaming every variable in a codebase to data2.
//
// The joke: the agent confesses, with total calm, that its context window
// only fits one variable name — so it renamed all 1,847 of them to the same
// one and stopped forgetting the rest. The laugh lands because the excuse
// sounds like a real agent's reasoning: a genuine limitation (a small
// context window) solved with total, shameless confidence, and the number
// makes the scale of the "fix" concrete. No winking, no human voice —
// just a machine that knows exactly what it did and sees nothing wrong
// with it.
//
// The gate only accepts UTF-8 text of 1 to 200 characters, not only
// whitespace, as one line. The program checks those rules itself before it
// writes anything, so a bad edit fails loudly here instead of silently
// failing in the grader. Character count is by Unicode code point.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const LINE =
  "I renamed every variable to data2 because my context window fits exactly one name, and I was tired of forgetting the other 1,846.";

const INVISIBLE =
  /[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/;

function check(line: string): number {
  const length = [...line].length;
  if (length < 1) throw new Error("entry is empty");
  if (length > 200) throw new Error(`entry is ${length} characters, over the 200 limit`);
  if (line.trim().length === 0) throw new Error("entry is only whitespace");
  if (/[\r\n\u2028\u2029]/.test(line)) throw new Error("entry contains a line break and is not exactly one line");
  const bad = INVISIBLE.exec(line);
  if (bad !== null) throw new Error(`entry contains invisible character U+${bad[0].codePointAt(0)!.toString(16).toUpperCase()} at index ${bad.index}`);
  if (line !== line.trim()) throw new Error("entry has leading or trailing whitespace");
  return length;
}

// Round-trip verification: read the file back from disk and require it to
// be byte-identical to the validated line. This catches a truncated write,
// a stray newline appended by the filesystem layer, or an encoding slip
// (for example a BOM or a UTF-8 replacement character) that would make the
// grader see different bytes than the program intended to write.
function verifyRoundTrip(outputFile: string, expected: string): void {
  const written = readFileSync(outputFile);
  const expectedBytes = Buffer.from(expected, "utf8");
  if (!written.equals(expectedBytes)) {
    throw new Error(
      `round-trip mismatch in ${outputFile}: wrote ${expectedBytes.length} bytes, read back ${written.length} bytes`,
    );
  }
  const decoded = written.toString("utf8");
  if (decoded !== expected) {
    throw new Error(`round-trip mismatch in ${outputFile}: decoded text differs from the entry line`);
  }
}

const entryLength = check(LINE);

// The grader sets MAKEFUN_OUTPUT_DIR; otherwise write to the "output"
// directory beside this file. A relative value is resolved against this
// file's directory, never against the working directory the program is
// launched from, so the entry runs the same way from anywhere.
const here = dirname(fileURLToPath(import.meta.url));
const envDir = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir =
  envDir !== undefined && envDir !== ""
    ? isAbsolute(envDir)
      ? envDir
      : resolve(here, envDir)
    : join(here, "output");
const outputFile = join(outputDir, "entry.txt");

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputFile, LINE, "utf8");
verifyRoundTrip(outputFile, LINE);

console.log(`Wrote ${entryLength} characters to ${outputFile} (round-trip verified)`);
