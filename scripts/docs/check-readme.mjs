#!/usr/bin/env node
/**
 * Front-door gate (#675, #721): front doors stay front doors, not
 * implementation logs.
 *
 * Asserts:
 * 1. Each front door is within its line (and, where set, character) cap.
 * 2. README.md exists.
 * 3. Every relative link in a front door resolves from that file's folder.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const trailingNewline = /\n$/u;

const uncapped = Number.POSITIVE_INFINITY;

const frontDoors = [
  {
    chars: uncapped,
    file: "README.md",
    lines: 150,
    move: "Move the detail into docs/ or CONTRIBUTING.md instead of growing the front door.",
    required: true,
  },
  {
    chars: 4000,
    file: "CONTRIBUTING.md",
    lines: 60,
    move: "Move the detail into DESIGN.md or an ADR under docs/adr/.",
    required: false,
  },
  {
    chars: uncapped,
    file: ".github/workflows/README.md",
    lines: 20,
    move: "Keep only what the YAML and repo settings cannot say; open a GitHub issue for follow-ups instead of writing them into prose.",
    required: false,
  },
];

const failures = [];
const summary = [];

for (const door of frontDoors) {
  const size = sizeOf(door.file);

  if (!size) {
    if (door.required) {
      failures.push(`${door.file} is missing.`);
    }
    continue;
  }

  summary.push(`${door.file} ${size.lines}/${door.lines} lines`);

  if (size.lines > door.lines) {
    failures.push(
      `${door.file} is ${size.lines} lines; the cap is ${door.lines}. ${door.move}`
    );
  }

  if (size.chars > door.chars) {
    failures.push(
      `${door.file} is ${size.chars} characters; the cap is ${door.chars}. ${door.move}`
    );
  }

  for (const match of read(door.file).matchAll(/\]\((?<target>[^)\s]+)\)/gu)) {
    const target = match.groups?.target ?? "";

    if (
      target.startsWith("#") ||
      /^(?:[a-z][a-z0-9+.-]*:|\/\/)/iu.test(target) ||
      target.startsWith("/")
    ) {
      continue;
    }

    const path = decodeURIComponent(target.split("#")[0].split("?")[0]);

    if (path && !existsSync(resolve(root, dirname(door.file), path))) {
      failures.push(`${door.file} links to ${target}, which does not exist.`);
    }
  }
}

if (failures.length > 0) {
  console.error(`README checks failed (${summary.join(", ")}):`);
  for (const failure of failures) {
    console.error(`  - ${failure}`);
  }
  process.exit(1);
}

console.log(`README checks passed (${summary.join(", ")}).`);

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
