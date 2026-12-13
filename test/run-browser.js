#!/usr/bin/env node
/* Runs test/selftest.html in a headless browser and fails on any FAIL line.

   The harness drives the real index.html inside an iframe — typing in fields,
   clicking boxes, importing files, following a share link — and prints its
   results into a <pre>, which this script reads back out of the dumped DOM.

   Usage: node test/run-browser.js [case …]
   With no arguments it runs every case. Set BROWSER to point at a binary, and
   BROWSER_LANG to run under a different locale. */
"use strict";

const { execFileSync, spawn, spawnSync } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const http = require("http");

const root = path.resolve(__dirname, "..");
/* Every case, with the number of assertions it has to produce — run in this
   order, which is the insertion order of these keys.

   The number matters as much as the FAIL lines. A case that throws halfway
   does not report a failure: it just stops, and the run stays green while most
   of the case never ran. That is how eleven cases went quiet at once when a
   first visit stopped creating a sheet by itself — seven of them printed a
   single assertion and no complaint at all, and only the total gave it away.

   A floor, not an exact count: adding an assertion should stay easy, losing
   one silently should not. Raise the number in the same commit that adds
   assertions, so the floor keeps its teeth. */
const CASES = {
  basic: 36, quarantine: 11, share: 8, sharebtn: 11, lang: 19, langpath: 7,
  print: 12,
  import: 13, lock: 20, lockconflict: 4, random: 20, randomspread: 3,
  appearance: 19, players: 23, migrate: 13, round: 12, roundlast: 8,
  roundspread: 3, rrs: 25, rrsdialog: 33, rrsprint: 18, rrspools: 14,
  rrsexpert: 13, expert: 10, mts: 16, mtsexpert: 10, mtsprint: 10, deck: 36, herolist: 33, help: 17, news: 27, version: 10, theme: 13,
  mojo: 17, mojoexpert: 11, mojoprint: 11,
  sm: 25, smrep: 21, smexpert: 12, smprint: 12,
  mg: 27, mgrole: 38, mgexpert: 12, mgprint: 16,
  ne: 24, neschemes: 14, neexpert: 12, neprint: 14,
  aoa: 24, aoamissions: 16, aoaexpert: 12, aoaprint: 13,
  gmw: 27, gmwmarket: 30, gmwunits: 23, gmwexpert: 15, gmwprint: 16,
  aos: 32, aosevidence: 21, aosexpert: 13, aosprint: 13,
  csc: 12, cscexpert: 10, cscprint: 9,
  sl: 45, sldie: 17, slexpert: 12, slprint: 13,
  pwa: 19, offline: 4,
};
const cases = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CASES);
const PORT = Number(process.env.PORT || 8139);
/* The browser locale is pinned, because the app picks its language from
   navigator.language when nothing is stored. Leaving it to the machine made
   this suite pass on a German desktop and fail in CI, so the cases now pin the
   app language themselves and the browser runs under a fixed, deliberately
   non-German locale that would catch the assumption again. */
const LANG = process.env.BROWSER_LANG || "en-US";

/* Browsers that can be told to dump a rendered DOM. Chrome and Edge share the
   flag, so either will do; the first one found wins. */
function findBrowser() {
  if (process.env.BROWSER) return process.env.BROWSER;
  const candidates = [
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  ];
  for (const c of candidates) if (fs.existsSync(c)) return c;
  for (const c of ["google-chrome", "chromium", "chrome"]) {
    try {
      execFileSync(process.platform === "win32" ? "where" : "which", [c],
        { stdio: "ignore" });
      return c;
    } catch (e) { /* keep looking */ }
  }
  return null;
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

/* The app must be served over http: it uses localStorage and a same-origin
   iframe, and file:// gives each document its own opaque origin. */
function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      /* A request that is answered late on purpose, in real time. Headless
         Chrome's virtual clock stands still while a fetch is pending and races
         to the end of its budget the moment none is — which it does while a
         service worker registers and installs, because none of that is a
         fetch the page is waiting on. test/pwa-wait.html keeps one of these in
         flight until the worker is active, and that is the whole trick. */
      if (req.url.indexOf("/__hold") === 0) {
        setTimeout(() => res.writeHead(200, { "cache-control": "no-store" }).end("ok"), 1500);
        return;
      }
      const rel = decodeURIComponent(req.url.split("?")[0].split("#")[0]).replace(/^\/+/, "");
      const file = path.join(root, rel || "index.html");
      if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404).end("not found");
        return;
      }
      res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" });
      fs.createReadStream(file).pipe(res);
    });
    server.listen(PORT, "127.0.0.1", () => resolve(server));
  });
}

/* `limitMs` is a REAL-time limit, for the one case that can hang instead of
   failing: a page that cannot load is shown as Chrome's error page, which
   retries on its own, and a fetch that is always pending stops the virtual
   clock for good. Killed, the browser has dumped nothing, and the case reports
   that as the failure it is. The whole process tree goes, so no renderer is
   left holding the profile. */
function dumpDom(browser, url, profile, extra, limitMs) {
  return new Promise((resolve, reject) => {
    const args = [
      "--headless=new", "--disable-gpu", "--no-sandbox", "--no-first-run",
      "--disable-dev-shm-usage", "--user-data-dir=" + profile,
      "--lang=" + LANG, "--accept-lang=" + LANG,
    ].concat(extra || [], ["--virtual-time-budget=25000", "--dump-dom", url]);
    const child = spawn(browser, args, { stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => { out += d; });
    let timer = null;
    if (limitMs) {
      timer = setTimeout(() => {
        if (process.platform === "win32") {
          spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
        } else {
          child.kill("SIGKILL");
        }
      }, limitMs);
    }
    child.on("error", reject);
    child.on("close", () => { clearTimeout(timer); resolve(out); });
  });
}

function decodeEntities(s) {
  return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}

/* The one case that is not in selftest.html, because it needs what that page
   cannot do: take the server away. Every other case drives the app inside an
   iframe, where pwa.js deliberately registers no service worker; this one loads
   index.html TOP-LEVEL, twice, with the same browser profile — once online, so
   the worker installs and copies the shell, and once with the server stopped.

   What the second load has to show is not "a page" but the APP: the campaign
   dialog's choices are written by core.js out of the registered campaigns, so
   finding one per campaign script proves that the page, core.js and every
   campaign module came out of the cache, not merely index.html.

   Between the two, test/pwa-wait.html opens the app top-level in a window of
   its own and waits until the worker pwa.js registers there is active, shell
   copied. It registers nothing itself: if pwa.js registered no worker, the
   case has to say so rather than have the helper paper over it. The plain
   first load before it only checks the online app; on its own it would not
   get the worker installed, because the virtual clock ends the run first (see
   /__hold in serve()). */
async function offlineCase(browser, tmp) {
  const lines = [];
  const say = (ok, name, extra) =>
    lines.push((ok ? "PASS " : "FAIL ") + name + (extra == null ? "" : "  -> " + extra));
  const profile = path.join(tmp, "p_offline");
  const base = "http://127.0.0.1:" + PORT + "/";
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const campaigns = (html.match(/<script src="campaigns\/[^"]+"/g) || []).length;
  const choices = (dom) =>
    (dom.match(/<input[^>]*type="radio"[^>]*>/g) || []).length;

  const LIMIT = 90000;
  const first = await dumpDom(browser, base + "index.html", profile, [], LIMIT);
  say(choices(first) >= campaigns, "online, the app offers every campaign",
    choices(first) + " of " + campaigns);
  /* Popups allowed: the helper opens the app in a window of its own, so that
     pwa.js runs top-level and registers the worker the way it would for a
     real visitor. */
  const waited = await dumpDom(browser, base + "test/pwa-wait.html", profile,
    ["--disable-popup-blocking"], LIMIT);
  say(/data-worker="ready"/.test(waited), "the worker pwa.js registered is active",
    (/data-worker="([^"]*)"/.exec(waited) || [])[1]);

  /* Stop the server, connections and all, so the second load meets a closed
     port rather than a socket kept alive from the first. */
  await new Promise((resolve) => {
    serverRef.close(resolve);
    if (serverRef.closeAllConnections) serverRef.closeAllConnections();
  });
  const offline = await dumpDom(browser, base + "index.html", profile, [], LIMIT);
  serverRef = await serve();
  say(choices(offline) >= campaigns,
    "offline, the same app starts from the worker's copy",
    choices(offline) + " of " + campaigns);
  say(/<html[^>]*lang="de"/.test(offline) || /<html[^>]*lang="en"/.test(offline),
    "and core.js set its language, so it ran");
  lines.push("TOTAL " + lines.length + " FAILURES " +
    lines.filter((l) => l.indexOf("FAIL") === 0).length);
  return lines.join("\n");
}

let serverRef = null;

(async function main() {
  const browser = findBrowser();
  if (!browser) {
    console.error("No Chrome or Edge binary found. Set BROWSER=/path/to/chrome.");
    console.error("The browser self-test did NOT run — this is a skip, not a pass.");
    process.exit(2);
  }
  console.log("browser: " + browser + "   locale: " + LANG);
  serverRef = await serve();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "mcclog-test-"));
  let failures = 0, total = 0;

  for (const name of cases) {
    let m;
    if (name === "offline") {
      m = [null, await offlineCase(browser, tmp)];
    } else {
      const url = "http://127.0.0.1:" + PORT + "/test/selftest.html?case=" + name;
      const dom = await dumpDom(browser, url, path.join(tmp, "p_" + name));
      m = dom.match(/<pre id="out">([\s\S]*?)<\/pre>/);
    }
    console.log("\n=== " + name + " ===");
    if (!m) {
      failures++;
      console.log("  no output — the harness never reported");
      if (process.env.GITHUB_ACTIONS) {
        console.log("::error title=" + name + "::the harness never reported");
      }
      continue;
    }
    const text = decodeEntities(m[1]).trim();
    console.log(text.split("\n").map((l) => "  " + l).join("\n"));
    let seen = 0;
    for (const line of text.split("\n")) {
      if (/^(FAIL|ERROR|REJECT|TIMEOUT)/.test(line)) {
        failures++;
        /* Also as a workflow command, so a red run says WHY on the CI
           summary. Without this the only signal in the UI is "exit code
           1", and the log itself needs admin rights on the repo. */
        if (process.env.GITHUB_ACTIONS) {
          console.log("::error title=" + name + "::" + line);
        }
      }
      if (/^(PASS|FAIL)/.test(line)) { total++; seen++; }
    }

    /* The case reported, so it is a real one and owes a floor. Without an entry
       there is nothing holding it to a size, which is the hole this closes. */
    const floor = CASES[name];
    let short = null;
    if (floor === undefined) {
      short = "no assertion floor on record — add it to CASES";
    } else if (seen < floor) {
      short = "only " + seen + " of at least " + floor +
        " assertions ran — the case stopped early";
    }
    if (short) {
      failures++;
      console.log("  " + short);
      if (process.env.GITHUB_ACTIONS) {
        console.log("::error title=" + name + "::" + short);
      }
    }
  }

  serverRef.close();
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log("\n" + total + " assertions, " + failures + " failure(s).");
  process.exit(failures === 0 ? 0 : 1);
})();
