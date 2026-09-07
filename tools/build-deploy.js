#!/usr/bin/env node
/* Puts everything that belongs on the web server into deploy/, and nothing
   else. Run with `node tools/build-deploy.js` from the repo root.

   This is NOT a build step. Nothing is compiled, minified, bundled or
   rewritten — every file arrives byte for byte as it is in the repo, which is
   the whole point of a project with no build step. What this does is decide
   WHICH files, and refuse to produce a folder that must not go online.

   The list is DERIVED rather than written down. index.html names its own
   scripts and stylesheet, styles.css names its own fonts, and the campaigns are
   whatever is in campaigns/. A hard-coded list is a list that goes stale on the
   day a twelfth campaign ships, and the failure — a campaign that silently does
   not load in production — looks like anything but a packaging mistake.

   deploy/ is gitignored: it is output, and a second copy of the app in the
   repository would drift from the first. */
"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const out = path.join(root, "deploy");

let problems = [];
function refuse(what) { problems.push(what); }

function read(rel) { return fs.readFileSync(path.join(root, rel), "utf8"); }

// ------------------------------------------------------------ what goes out
const html = read("index.html");

/* Everything index.html asks the browser for, plus the page itself. */
const files = new Set(["index.html", "legal.html"]);
for (const m of html.matchAll(/<script src="([^"]+)"/g)) files.add(m[1]);
for (const m of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) files.add(m[1]);

/* The fonts, named by the stylesheet rather than by globbing fonts/: the
   licence has to travel with them, and a directory copy would also carry
   anything left lying about in there. */
const css = read("styles.css");
for (const m of css.matchAll(/url\("(fonts\/[^"]+)"\)/g)) files.add(m[1]);
files.add("fonts/OFL.txt");

/* The two pretty language entry points, and the Apache rules for the short
   share link and the content-security policy. */
files.add("de/index.html");
files.add("en/index.html");
files.add(".htaccess");

/* The backend, minus the two files that must not be published. config.php is
   handled separately below; config.sample.php is documentation for us, not for
   the server. */
function walk(rel) {
  for (const entry of fs.readdirSync(path.join(root, rel), { withFileTypes: true })) {
    const child = rel + "/" + entry.name;
    if (entry.isDirectory()) walk(child);
    else files.add(child);
  }
}
walk("api");
files.delete("api/config.sample.php");
files.delete("api/config.php");

/* Deliberately absent, and each for its own reason:

     test/         the suite drives the real app; shipping it would put a page
                   that clears localStorage on a public address
     docs/         operator notes, in German, about the server they are on
     *.pdf         the publishers' campaign sheets — gitignored here for the
                   same reason they must not go on a public server
     preview/      the mirror of a branch, only meaningful on GitHub Pages
     .github/      CI
     README, CLAUDE.md, tools/, .gitignore, .nojekyll */

// -------------------------------------------------------------- the refusals
/* An unfinished privacy notice that looks finished is exactly the thing this
   whole guard exists for, so it stops the packaging rather than warning about
   it. Same list test/lint.js checks; repeated here because a deploy can happen
   from a working tree nobody ran lint in. */
const holes = [...new Set([...read("legal.html").matchAll(/\[\[([A-Z]+)\]\]/g)]
  .map((m) => m[1]))];
if (holes.length) {
  refuse("legal.html still has placeholders: " +
    holes.map((h) => "[[" + h + "]]").join(", ") +
    "\n       Fill them in — see docs/BETRIEB.md, section 6.");
}

/* config.php is the one file that cannot come out of the repository, because it
   holds the pepper. Two ways to get it onto the server, and this supports the
   sane one: keep it locally (it is gitignored), and it is copied out with
   everything else. Without it the folder is still built — the server would just
   answer "api/config.php is missing" on the first request, which is a clear
   enough error to fix from a phone. */
const hasConfig = fs.existsSync(path.join(root, "api/config.php"));
if (hasConfig) {
  files.add("api/config.php");
  const cfg = read("api/config.php");
  if (cfg.includes("CHANGE-ME")) {
    refuse("api/config.php still contains the placeholder pepper (CHANGE-ME).");
  }
  if (cfg.includes("example.de") || cfg.includes("example.com")) {
    refuse("api/config.php still points at example.de — set 'origin' and 'mail_from'.");
  }
  if (/'selftest_token'\s*=>\s*'[^']+'/.test(cfg)) {
    /* Not fatal: it is switched on deliberately for the first deployment. But
       it must not be left on, and this is the last moment anybody looks. */
    console.log("  NOTE  selftest_token is set — remember to remove it once the " +
      "self-test has run.\n");
  }
}

/* Every file named above has to be real. A missing one here means index.html
   points at something that is not in the repo, and the symptom in production is
   a blank page. */
for (const rel of files) {
  if (!fs.existsSync(path.join(root, rel))) refuse("missing file: " + rel);
}

if (problems.length) {
  console.error("Refusing to build deploy/:\n");
  for (const p of problems) console.error("  - " + p);
  console.error("\nNothing was written.");
  process.exit(1);
}

// -------------------------------------------------------------------- copy
/* Removed rather than merged: a stale file left behind from a previous run is
   a file that gets uploaded and nobody knows why it is there. */
fs.rmSync(out, { recursive: true, force: true });

let bytes = 0;
for (const rel of [...files].sort()) {
  const dst = path.join(out, rel);
  fs.mkdirSync(path.dirname(dst), { recursive: true });
  fs.copyFileSync(path.join(root, rel), dst);
  bytes += fs.statSync(dst).size;
}

console.log("deploy/ written — " + files.size + " files, " +
  (bytes / 1024).toFixed(0) + " KB\n");
console.log("Upload the CONTENTS of deploy/ into the document root.\n");
if (!hasConfig) {
  console.log("  api/config.php is NOT in the folder: it does not exist here yet.");
  console.log("  Copy api/config.sample.php to api/config.php, fill it in, and");
  console.log("  run this again — or create it directly on the server.\n");
}
console.log("Then, once: api/selftest.php?t=<token from config.php>");
console.log("See docs/BETRIEB.md for the whole walkthrough.");
