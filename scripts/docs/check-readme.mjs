#!/usr/bin/env node
/**
 * Front-door gate (#675): README.md and CONTRIBUTING.md stay front doors, not
 * implementation logs.
 *
 * Asserts:
 * 1. README.md is within its line cap.
 * 2. CONTRIBUTING.md is within its line and character caps.
 * 3. Every relative link in README.md and CONTRIBUTING.md resolves.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const lineCap = 150;
const contributingCaps = { chars: 4000, lines: 60 };
const frontDoorFiles = ["README.md", "CONTRIBUTING.md"];
const trailingNewline = /\n$/u;

const failures = [];

const readmeSize = sizeOf("README.md");
const readmeLines = readmeSize?.lines ?? 0;

if (!readmeSize) {
  failures.push("README.md is missing.");
} else if (readmeLines > lineCap) {
  failures.push(
    `README.md is ${readmeLines} lines; the cap is ${lineCap}. Move the detail into docs/ or CONTRIBUTING.md instead of growing the front door.`
  );
}

const contributingSize = sizeOf("CONTRIBUTING.md");

if (contributingSize) {
  if (contributingSize.lines > contributingCaps.lines) {
    failures.push(
      `CONTRIBUTING.md is ${contributingSize.lines} lines; the cap is ${contributingCaps.lines}. Move the detail into DESIGN.md, an ADR under docs/adr/, or .github/workflows/README.md.`
    );
  }

  if (contributingSize.chars > contributingCaps.chars) {
    failures.push(
      `CONTRIBUTING.md is ${contributingSize.chars} characters; the cap is ${contributingCaps.chars}. Same rule: move the detail into its owning doc.`
    );
  }
}

for (const file of frontDoorFiles) {
  if (!existsSync(resolve(root, file))) {
    continue;
  }

  for (const match of read(file).matchAll(/\]\((?<target>[^)\s]+)\)/gu)) {
    const target = match.groups?.target ?? "";

    if (
      target.startsWith("#") ||
      /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(target) ||
      target.startsWith("/")
    ) {
      continue;
    }

    const path = decodeURIComponent(target.split("#")[0].split("?")[0]);

    if (path && !existsSync(resolve(root, path))) {
      failures.push(`${file} links to ${target}, which does not exist.`);
    }
  }
}

const summary = `README.md ${readmeLines}/${lineCap} lines, CONTRIBUTING.md ${contributingSize?.lines ?? 0}/${contributingCaps.lines} lines`;

if (failures.length > 0) {
  console.error(`README checks failed (${summary}):`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log(`README checks passed (${summary}).`);

function read(file) {
  return readFileSync(resolve(root, file), "utf8");
}

/** Line and character count, or null when the file is absent. */
function sizeOf(file) {
  if (!existsSync(resolve(root, file))) {
    return null;
  }

  const text = read(file);

  return {
    chars: text.length,
    lines: text.replace(trailingNewline, "").split("\n").length,
  };
}
