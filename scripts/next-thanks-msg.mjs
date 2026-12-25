#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const tsSource = fs.readFileSync(
  path.join(repoRoot, "src/lib/thanks-languages.ts"),
  "utf8"
);

const entryRegex = /\{\s*code:\s*"([^"]+)",\s*language:\s*"([^"]+)",\s*phrase:\s*"([^"]+)"\s*\}/g;
const LANGUAGES = [];
let match;
while ((match = entryRegex.exec(tsSource)) !== null) {
  LANGUAGES.push({ code: match[1], language: match[2], phrase: match[3] });
}

if (LANGUAGES.length === 0) {
  throw new Error("Failed to parse THANKS_CHIPHUNG_LANGUAGES");
}

export function formatThanksMessage(commitIndex) {
  const safeIndex = Math.max(0, Math.floor(commitIndex));
  const total = LANGUAGES.length;
  const langIdx = safeIndex % total;
  const cycle = Math.floor(safeIndex / total);
  const entry = LANGUAGES[langIdx];
  return cycle === 0 ? entry.phrase : `${entry.phrase} - ${entry.code}${cycle}`;
}

function getExistingMessagesSet() {
  try {
    const out = execSync("git log --format=%s", {
      cwd: repoRoot,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    if (!out) return new Set();
    return new Set(out.split("\n").map((s) => s.trim()).filter(Boolean));
  } catch {
    return new Set();
  }
}

function pickNextUnusedMessage() {
  const used = getExistingMessagesSet();
  for (let i = 0; i < LANGUAGES.length * 1000; i++) {
    const candidate = formatThanksMessage(i);
    if (!used.has(candidate)) {
      return candidate;
    }
  }
  return formatThanksMessage(used.size);
}

const args = process.argv.slice(2);

if (args[0] === "--index") {
  const idx = Number.parseInt(args[1] || "0", 10);
  process.stdout.write(formatThanksMessage(idx));
} else if (args[0] === "--verify") {
  const codes = new Set();
  const phrases = new Set();
  for (const item of LANGUAGES) {
    if (codes.has(item.code)) throw new Error(`Duplicate code: ${item.code}`);
    if (phrases.has(item.phrase)) throw new Error(`Duplicate phrase: ${item.phrase}`);
    codes.add(item.code);
    phrases.add(item.phrase);
  }
  console.log(`Verified ${LANGUAGES.length} unique languages.`);
  console.log("Sample #0:", formatThanksMessage(0));
  console.log("Sample #1:", formatThanksMessage(1));
  console.log("Sample #2:", formatThanksMessage(2));
  console.log(`Sample #${LANGUAGES.length} (loop 1 start):`, formatThanksMessage(LANGUAGES.length));
  console.log(`Sample #${LANGUAGES.length + 1} (loop 1 second):`, formatThanksMessage(LANGUAGES.length + 1));
  console.log(`Sample #${LANGUAGES.length * 2} (loop 2 start):`, formatThanksMessage(LANGUAGES.length * 2));
} else if (args[0] === "--hook") {
  const msgFile = args[1];
  if (msgFile && fs.existsSync(msgFile)) {
    fs.writeFileSync(msgFile, pickNextUnusedMessage() + "\n", "utf8");
  }
} else {
  process.stdout.write(pickNextUnusedMessage() + "\n");
}
