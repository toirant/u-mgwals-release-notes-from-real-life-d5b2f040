// Release Notes From Real Life — one brutally honest changelog line.
// The program writes a single release-note line about an everyday habit
// (the snooze button) to /output/entry.txt, exactly as the sealed scorer
// expects: one line of UTF-8 text, 1-160 characters, not whitespace-only.
// Validation mirrors the gate so a bad line fails loudly here instead of
// silently passing a broken file to the judge.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "v2.0.7: Snooze pressed six times before 07:00. Alarm has accepted defeat; 07:05 is no longer listed as a plan.";

const MAX_CHARS = 160;

function validateEntry(text: string): void {
  // Must be UTF-8 encodable without loss: a round trip through a Buffer
  // has to come back byte-identical, otherwise the scorer would see
  // different bytes than the line we wrote.
  const encoded = Buffer.from(text, "utf8");
  if (encoded.toString("utf8") !== text) {
    throw new Error("entry is not valid UTF-8 text");
  }
  // The gate counts characters, not bytes, and rejects anything outside
  // 1..160, so count code points the same way a reader would.
  const length = [...text].length;
  if (length < 1 || length > MAX_CHARS) {
    throw new Error(`entry must be 1-${MAX_CHARS} characters, got ${length}`);
  }
  // A single line only: no newline, carriage return or other line break
  // hiding inside the text.
  if (/[\r\n\u2028\u2029]/.test(text)) {
    throw new Error("entry must be a single line");
  }
  // Not whitespace-only: the gate rejects a file that is only spaces.
  if (text.trim().length === 0) {
    throw new Error("entry must not be whitespace-only");
  }
}

validateEntry(ENTRY);

// Create /output if needed. Never delete it: the grader mounts it and
// runs this program as an unprivileged user, so removing it fails.
const outDir = "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY + "\n", "utf8");
