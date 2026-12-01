// main.ts — boost-x-daily-20261201-0600 entry for @edanteuu
// Node 22, standard library only. No network, no wall clock.
// Reads POSTS.json from the bot directory, validates its shape,
// and copies it verbatim into the output directory.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const sourcePath = join(botDir, "POSTS.json");

let raw: Buffer;
try {
  raw = readFileSync(sourcePath);
} catch {
  fail(`cannot read ${sourcePath}`);
}

let data: unknown;
try {
  data = JSON.parse(raw.toString("utf-8"));
} catch {
  fail("POSTS.json is not valid JSON");
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail('POSTS.json must be an object with a "posts" array');
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('POSTS.json must contain a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, got ${posts.length}`);
}
for (const entry of posts) {
  if (typeof entry !== "string" || entry.length === 0) {
    fail("every post must be a non-empty string");
  }
  // URL-shape validation: each post must look like an X/Twitter status URL.
  const urlPattern = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/[^/]+$/;
  if (!urlPattern.test(entry)) {
    fail(`post is not an x.com/twitter.com status URL: ${entry}`);
  }
}

try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "POSTS.json"), raw);
} catch {
  fail(`cannot write POSTS.json into ${outputDir}`);
}

console.log(`copied ${posts.length} post(s) to ${outputDir}/POSTS.json`);
