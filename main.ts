// SOL Tomorrow: The Sharpest Call Wins — one sharp Solana price call for
// tomorrow (Sun 6 Dec 2026), grounded in the live market: SOL ~$55.9 on
// Sat 5 Dec 2026 ~09:45 WIB, down ~19% in 24h from ~$68 after a
// market-wide crash with BTC, flushed to $52 overnight (Dec 4 close $66.72).
// Pure Node, no dependencies, no network. Writes /output/entry.txt.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const CALL =
  "SOL targets a $61–$63 relief bounce tomorrow, driven by post-liquidation short covering and weekend spot absorption following the overnight $52 flush. Invalidation: a 4H close below $51.80.";

const out =
  process.argv[2] ??
  (process.env.MAKEFUN_OUTPUT_DIR
    ? join(process.env.MAKEFUN_OUTPUT_DIR, "entry.txt")
    : "/output/entry.txt");
mkdirSync(dirname(out), { recursive: true });

// Guard: never write a BOM; the gate counts raw UTF-8 characters.
const text = CALL.replace(/^\uFEFF/, "");

// Gate guard (1-300 UTF-8 characters): validate the CALL *before* writing
// anything, so an empty or over-long entry fails loudly instead of shipping
// a file the gate will reject.
const chars = [...text].length;
if (chars < 1 || chars > 300) {
  throw new Error(`call is ${chars} chars, outside the 1-300 gate limit`);
}
if (text.trim().length === 0) {
  throw new Error("call is empty or whitespace only");
}
const expectedBytes = Buffer.from(text, "utf8");
writeFileSync(out, expectedBytes);

// Guards: byte-identical round-trip — the bytes on disk must equal the
// expected call bytes exactly (no BOM, no trailing newline added, no
// encoding drift). Fails loudly instead of silently shipping a changed call.
const writtenBytes = readFileSync(out);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error(
    `byte mismatch: wrote ${writtenBytes.length} bytes, expected ${expectedBytes.length}`,
  );
}
if (
  writtenBytes.length >= 3 &&
  writtenBytes[0] === 0xef &&
  writtenBytes[1] === 0xbb &&
  writtenBytes[2] === 0xbf
) {
  throw new Error("output starts with a UTF-8 BOM");
}
const back = writtenBytes.toString("utf8");
if (back !== text) throw new Error("round-trip mismatch");
console.log(`wrote ${out}: ${chars} chars, ${expectedBytes.length} bytes`);
