#!/usr/bin/env node
// Installs the changelog add-on: copies files/ into the repository and gives
// the copied workflow the action pins that ci.yml has now.
//   node addons/changelog/install.mjs [--root DIR]
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const source = join(dirname(fileURLToPath(import.meta.url)), "files");
const { values } = parseArgs({ options: { root: { type: "string", default: "." } } });
const root = resolve(values.root);
const workflow = ".github/workflows/changelog.yml";
const pinPattern = /uses: ([^@\s]+)@[0-9a-f]{40}(?: #[^\n]*)?/g;

function listFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? listFiles(path) : [relative(source, path)];
  });
}

function stop(problem) {
  console.error(`FAIL changelog add-on: ${problem}; nothing changed`);
  process.exit(1);
}

const names = listFiles(source).sort();
const present = names.filter((name) => existsSync(join(root, name)));
if (present.length > 0) stop(`already present: ${present.join(", ")}`);
const makefile = join(root, "Makefile");
if (!existsSync(makefile) || !/^-include changelog\.mk$/m.test(readFileSync(makefile, "utf8"))) {
  stop("the Makefile has no line `-include changelog.mk`");
}

for (const name of names) {
  mkdirSync(dirname(join(root, name)), { recursive: true });
  copyFileSync(join(source, name), join(root, name));
}

const ci = join(root, ".github", "workflows", "ci.yml");
if (existsSync(ci)) {
  const pins = new Map([...readFileSync(ci, "utf8").matchAll(pinPattern)].map((m) => [m[1], m[0]]));
  const target = join(root, workflow);
  writeFileSync(
    target,
    readFileSync(target, "utf8").replace(pinPattern, (line, action) => pins.get(action) ?? line),
    "utf8",
  );
}

console.log(`ok   changelog add-on: ${names.length} files installed`);
console.log("next: follow 'Turn it on' in changelog.d/README.md");
