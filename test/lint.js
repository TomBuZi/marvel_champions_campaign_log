#!/usr/bin/env node
/* Checks that need no browser. Run with `node test/lint.js` from the repo root;
   CI runs the same file.

   These are possible only because i18n.js, widgets.js and every campaign's
   emptyState/normalize/migrate stay clear of the DOM — the scripts are loaded
   here through new Function("window", src) with a bare object as `window`. */
"use strict";

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
let failures = 0;

function check(name, ok, detail) {
  if (ok) {
    console.log("  ok    " + name);
  } else {
    failures++;
    console.log("  FAIL  " + name + (detail == null ? "" : "  -> " + detail));
  }
}
function section(title) { console.log("\n" + title); }
function read(rel) { return fs.readFileSync(path.join(root, rel), "utf8"); }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

/* Load the plain scripts into one shared fake window, in the same order
   index.html does. */
const win = {};
const campaigns = [];
win.registerCampaign = function (def) { campaigns.push(def); };
const SCRIPTS = ["version.js", "i18n.js", "news.js", "widgets.js", "heroes.js", "marvelcdb.js"]
  .concat(fs.readdirSync(path.join(root, "campaigns")).sort()
    .filter((f) => f.endsWith(".js")).map((f) => "campaigns/" + f));
for (const rel of SCRIPTS) new Function("window", read(rel))(win);

// ---------------------------------------------------------------- dictionaries
section("Dictionaries");
/* A key present in one language only shows up as a blank label at runtime, in
   the language nobody is testing in. */
function comparePair(label, dicts) {
  const de = Object.keys(dicts.de).sort();
  const en = Object.keys(dicts.en).sort();
  check(label + ": same keys in de and en", eq(de, en),
    "only de: " + de.filter((k) => !en.includes(k)) +
    " | only en: " + en.filter((k) => !de.includes(k)));
  for (const lang of ["de", "en"]) {
    const empty = Object.keys(dicts[lang])
      .filter((k) => typeof dicts[lang][k] === "string" && !dicts[lang][k].trim());
    check(label + ": no empty " + lang + " values", empty.length === 0, empty.join(","));
  }
}
comparePair("shell", win.I18N);
for (const def of campaigns) comparePair(def.id, def.i18n);

/* Every key referenced from the code has to exist somewhere: the shell
   dictionary for core.js and widgets.js, the campaign's own plus the shell for
   a campaign module. */
section("i18n keys used in code exist");
const shellKeys = new Set(Object.keys(win.I18N.de));
const usedInShell = new Set();
/* Three shapes, because the shell reaches its dictionary in three ways:
   core.js says tr().key or d.key, and a widget handed a campaign's t() says
   t("key") — the identity field's deck labels are all of that third kind and
   went unchecked until one of them was added. The \b keeps `closest("…")` and
   its kin out of the third pattern. */
for (const rel of ["core.js", "widgets.js"]) {
  for (const m of read(rel)
    .matchAll(/\btr\(\)\.([A-Za-z]+)|\bd\.([A-Za-z]+)|\bt\("([A-Za-z]+)"/g)) {
    usedInShell.add(m[1] || m[2] || m[3]);
  }
}
const missingShell = [...usedInShell].filter((k) => !shellKeys.has(k));
check("core.js and widgets.js reference known keys", missingShell.length === 0, missingShell.join(","));

for (const def of campaigns) {
  const src = read("campaigns/" + def.id + ".js");
  const own = new Set(Object.keys(def.i18n.de));
  const used = [...src.matchAll(/\bt\("([A-Za-z]+)"/g)].map((m) => m[1]);
  const missing = [...new Set(used)].filter((k) => !own.has(k) && !shellKeys.has(k));
  check(def.id + ": every t() key resolves", missing.length === 0, missing.join(","));
  const html = read("index.html");
  const declared = [...html.matchAll(/data-i18n(?:-title|-placeholder|-aria)?="([A-Za-z]+)"/g)]
    .map((m) => m[1]);
  const unknown = [...new Set(declared)].filter((k) => !shellKeys.has(k));
  check("index.html data-i18n keys exist", unknown.length === 0, unknown.join(","));
}

// ------------------------------------------------------------------- campaigns
/* Display names in a campaign's own tables — scenario names, card pools —
   carry an `en` and a `de`. A `de` of null means "no German name on record"
   and the English one is shown instead; an EMPTY string means exactly the
   same thing while LOOKING like a filled-in translation, so it is almost
   certainly a slip. This is source-level on purpose: those tables are
   private to their module, and exporting them just to test them would be
   the tail wagging the dog. */
section("Display names");
for (const def of campaigns) {
  const src = read("campaigns/" + def.id + ".js");
  const empties = [...src.matchAll(/^.*\bde:\s*(""|'')/gm)]
    .map((m) => m[0].trim());
  check(def.id + ": no empty de in a name table",
    empties.length === 0, empties.join(" | "));
}

section("Campaign definitions");
const seenIds = new Set();
const seenThemes = new Set();
for (const def of campaigns) {
  const p = def.id + ": ";
  check(p + "id is a kebab-case slug", /^[a-z0-9]+(-[a-z0-9]+)*$/.test(def.id), def.id);
  check(p + "id is unique", !seenIds.has(def.id));
  seenIds.add(def.id);
  check(p + "has a product code", typeof def.code === "string" && def.code.length > 0);
  check(p + "titles present", !!def.titleEn && !!def.titleDe);
  check(p + "stateVersion is a positive integer",
    Number.isInteger(def.stateVersion) && def.stateVersion > 0, def.stateVersion);
  for (const fn of ["emptyState", "normalize", "render", "renderPrint"]) {
    check(p + fn + "() is a function", typeof def[fn] === "function");
  }
  /* Help is an array of paragraphs, one <p> each. Checked as a shape rather
     than for truthiness, because an empty array is truthy and would have sailed
     through the old check as a campaign section that renders nothing at all.
     Equal paragraph counts because the English is a full translation of the
     German: a paragraph dropped on one side is otherwise nobody's to notice. */
  for (const lang of ["De", "En"]) {
    const paras = def["help" + lang];
    check(p + "help" + lang + " is a non-empty array of paragraphs",
      Array.isArray(paras) && paras.length > 0 &&
      paras.every((x) => typeof x === "string" && x.trim().length > 0),
      JSON.stringify(paras).slice(0, 60));
  }
  check(p + "help says the same number of things in both languages",
    Array.isArray(def.helpDe) && Array.isArray(def.helpEn) &&
    def.helpDe.length === def.helpEn.length,
    (def.helpDe || []).length + " de / " + (def.helpEn || []).length + " en");
  /* migrate() is only optional while stateVersion is 1: from version 2 on
     there is an older shape in the wild that has to be carried forward. */
  check(p + "migrate() present once stateVersion > 1",
    def.stateVersion === 1 || typeof def.migrate === "function");
  /* The skin hook, and the reason it is checked at all: two campaigns sharing
     a theme key would silently paint one of them in the other's colours, and
     the keys are short enough to collide by a typo -- MC45 is "aoa" and MC50
     "aos". A campaign with no theme falls back to its id, which is already
     unique. */
  const theme = def.theme || def.id;
  check(p + "theme key is unique", !seenThemes.has(theme), theme);
  seenThemes.add(theme);
}

// ------------------------------------------------------- data round-trip
section("Data round-trip");
for (const def of campaigns) {
  const p = def.id + ": ";
  const empty = def.emptyState();
  check(p + "normalize({}) equals emptyState()", eq(def.normalize({}), empty));
  check(p + "normalize(undefined) equals emptyState()", eq(def.normalize(undefined), empty));
  check(p + "normalize(null) equals emptyState()", eq(def.normalize(null), empty));
  check(p + "normalize([]) equals emptyState()", eq(def.normalize([]), empty));
  check(p + "emptyState survives a JSON round-trip",
    eq(def.normalize(JSON.parse(JSON.stringify(empty))), empty));

  /* A deliberately filthy input: wrong types, unknown ids, out-of-range
     numbers, nulls and duplicate values in a column that must stay unique. */
  const dirty = {
    players: [{ hero: "  Daredevil  ", hp: "500", deck: " 1213577 " },
              { hero: 7, hp: -2, deck: 42 },
              null,
              { hero: "x".repeat(500), hp: "nope",
                deck: "https://evil.example/deck/view/9" },
              { hero: "fifth player", deck: "abc" }],
    scenarios: [
      { slug: "the-getaway", completed: "true", villain: "electro", progress: "99" },
      { slug: "protection-racket", completed: 1, villain: "electro", progress: -3 },
      { slug: "does-not-exist", completed: true, villain: "bullseye", progress: 2 },
      { slug: "stop-the-presses", villain: "not-a-villain" },
      "not even an object",
    ],
    removed: ["  keep  ", "", null, "~struck", 42],
    flags: { trustEstablished: "true", maryDefeated: null, invented: true },
    somethingUnknown: { nested: [1, 2, 3] },
  };
  const once = def.normalize(dirty);
  const twice = def.normalize(once);
  check(p + "normalize is idempotent", eq(once, twice),
    JSON.stringify(once) + " vs " + JSON.stringify(twice));
  check(p + "normalized output has the shape of emptyState",
    eq(Object.keys(once).sort(), Object.keys(empty).sort()));
  check(p + "unknown top-level fields dropped", once.somethingUnknown === undefined);
  check(p + "normalize never throws on a string", (() => {
    try { def.normalize("garbage"); return true; } catch (e) { return false; }
  })());

  /* The deck field is the only one whose value ends up in an href, so it is
     checked on every campaign rather than in one campaign's own block: an id
     or nothing, never anything a link could be built out of that points
     somewhere else. The fixture above hands it a padded id, a number, a
     foreign address wearing MarvelCDB's path, and plain nonsense. */
  check(p + "every deck is a bare id or empty",
    once.players.every((pl) => /^(\d{1,12})?$/.test(pl.deck)),
    JSON.stringify(once.players.map((pl) => pl.deck)));
  check(p + "a padded id survives, a foreign address does not",
    once.players[0].deck === "1213577" && once.players[3].deck === "",
    JSON.stringify([once.players[0].deck, once.players[3].deck]));

  if (def.id === "fear-no-evil") {
    check(p + "row count fixed at 5", once.scenarios.length === 5);
    check(p + "unknown rows dropped",
      !once.scenarios.some((s) => s.slug === "does-not-exist"));
    check(p + "duplicate villain reduced to one",
      once.scenarios.filter((s) => s.villain === "electro").length === 1);
    check(p + "unknown villain cleared",
      once.scenarios.every((s) => s.villain === "" ||
        ["bullseye", "electro", "hammerhead", "purple-man", "typhoid-mary"].includes(s.villain)));
    check(p + "progress clamped to 0..3",
      once.scenarios.every((s) => Number.isInteger(s.progress) && s.progress >= 0 && s.progress <= 3),
      JSON.stringify(once.scenarios.map((s) => s.progress)));
    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    check(p + "a single player stays single",
      def.normalize({ players: [{ hero: "Echo" }] }).players.length === 1);
    check(p + "hp clamped and blanks stay null",
      once.players[0].hp === 99 && once.players[3].hp === null,
      JSON.stringify(once.players.map((x) => x.hp)));

    /* Version 1 always carried four player entries; version 2 carries only the
       players that exist. A stored sheet has to survive that. */
    const mig = (players) => def.normalize(def.migrate({ players }, 1)).players;
    const v1 = (heroes) => heroes.map((h) => ({ hero: h, hp: h ? 5 : null }));
    check(p + "migration trims a solo sheet to one player",
      mig(v1(["Daredevil", "", "", ""])).length === 1);
    check(p + "migration keeps both players of a duo",
      mig(v1(["Daredevil", "Echo", "", ""])).length === 2);
    check(p + "migration keeps a full table",
      mig(v1(["A", "B", "C", "D"])).length === 4);
    check(p + "migration keeps a gap between filled players",
      mig(v1(["A", "", "C", ""])).length === 3,
      JSON.stringify(mig(v1(["A", "", "C", ""]))));
    check(p + "migration never empties the sheet",
      mig(v1(["", "", "", ""])).length === 1);
    check(p + "migration keeps the hero names it carried",
      mig(v1(["Daredevil", "Echo", "", ""])).map((x) => x.hero).join(",") === "Daredevil,Echo");
    check(p + "migration is idempotent through normalize",
      eq(def.normalize(def.migrate({ players: v1(["A", "", "", ""]) }, 1)),
         def.normalize(def.normalize(def.migrate({ players: v1(["A", "", "", ""]) }, 1)))));
    check(p + "migrate leaves a current state alone",
      eq(def.normalize(def.migrate(JSON.parse(JSON.stringify(empty)), def.stateVersion)), empty));
    check(p + "flags are booleans",
      Object.values(once.flags).every((v) => typeof v === "boolean"));
    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: 1 }).expert === true);
    /* Hiding is not clearing: the hit points have to survive a sheet that is
       currently standard, or toggling by accident would cost data. */
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Echo", hp: 7 }] })
        .players[0].hp === 7);
    /* Version 3 added the flag. An older sheet that records hit points was an
       expert game — reading it as standard would hide numbers its owner had
       entered — while one that never recorded any is a standard game. */
    check(p + "a version 2 sheet with hit points migrates to expert level",
      def.normalize(def.migrate({ players: [{ hero: "Echo", hp: 7 }] }, 2)).expert === true);
    check(p + "a version 2 sheet without hit points stays standard",
      def.normalize(def.migrate({ players: [{ hero: "Echo", hp: null }] }, 2)).expert === false);
    /* Zero is a recorded value: a hero downed at the end of a scenario. */
    check(p + "a recorded zero counts as recorded",
      def.normalize(def.migrate({ players: [{ hero: "Echo", hp: 0 }] }, 2)).expert === true);
    check(p + "list entries trimmed, blanks dropped",
      eq(once.removed, ["keep", "~struck", "42"]), JSON.stringify(once.removed));
  }

  if (def.id === "rise-of-red-skull") {
    /* The generic fixture above feeds `scenarios` and `flags`, which this sheet
       does not have. They must land nowhere. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "the level is a real boolean", once.expert === false, once.expert);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    check(p + "list entries trimmed, blanks dropped",
      eq(once.removed, ["keep", "~struck", "42"]), JSON.stringify(once.removed));
    check(p + "the delay counter stays null when nothing said otherwise",
      once.delayCounters === null, once.delayCounters);

    /* Every card field on this sheet draws from a printed pool of four, so the
       fixture is about slugs that are wrong rather than text that is dirty. */
    const dirtyRrs = {
      players: [
        { hero: "  Captain America  ", hp: "500",
          obligations: ["martial-law", "not-a-card", "martial-law", 7, null],
          techUpgrade: "laser-cannon",
          basicUpgrade: "Combat Training",          // free text, not a slug
          rescuedAllies: ["white-tiger", "elektra", "nope"],
          engagedWithMinion: "true" },
        { hero: "Black Widow",
          obligations: ["martial-law"],             // same obligation: allowed
          techUpgrade: "laser-cannon",              // same upgrade: not allowed
          basicUpgrade: "basic-attack",
          rescuedAllies: ["elektra", "shang-chi"],  // Elektra already taken
          engagedWithMinion: 0 },
        "not even an object",
      ],
      expert: 1,
      experimentalWeapons: ["exo-suit", "laser-rifle", "exo-suit", "made-up"],
      delayCounters: -5,
      removed: 42,
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const r1 = def.normalize(dirtyRrs);
    check(p + "MC10 fixture is idempotent", eq(r1, def.normalize(r1)), JSON.stringify(r1));
    check(p + "hero trimmed, hp clamped",
      r1.players[0].hero === "Captain America" && r1.players[0].hp === 99);

    /* Unknown slugs out, duplicates out, and the survivors in the pool's own
       order — that ordering is what makes normalize a fixpoint. */
    check(p + "obligations reduced to known cards",
      eq(r1.players[0].obligations, ["martial-law"]),
      JSON.stringify(r1.players[0].obligations));
    check(p + "two players may hold the SAME obligation",
      r1.players[0].obligations.indexOf("martial-law") !== -1 &&
      r1.players[1].obligations.indexOf("martial-law") !== -1);
    check(p + "an unknown upgrade slug is cleared",
      r1.players[0].basicUpgrade === "", r1.players[0].basicUpgrade);
    check(p + "the same upgrade cannot go to two players",
      r1.players[0].techUpgrade === "laser-cannon" && r1.players[1].techUpgrade === "",
      JSON.stringify([r1.players[0].techUpgrade, r1.players[1].techUpgrade]));
    check(p + "an upgrade the first player does not hold is left alone",
      r1.players[1].basicUpgrade === "basic-attack", r1.players[1].basicUpgrade);
    check(p + "rescued allies come back in pool order",
      eq(r1.players[0].rescuedAllies, ["elektra", "white-tiger"]),
      JSON.stringify(r1.players[0].rescuedAllies));
    check(p + "an ally already rescued by someone else is dropped",
      eq(r1.players[1].rescuedAllies, ["shang-chi"]),
      JSON.stringify(r1.players[1].rescuedAllies));
    check(p + "but a player may hold several allies",
      r1.players[0].rescuedAllies.length === 2);
    check(p + "engaged flag is a real boolean",
      r1.players[0].engagedWithMinion === true &&
      r1.players[1].engagedWithMinion === false &&
      r1.players[2].engagedWithMinion === false);
    check(p + "experimental weapons deduped and in pool order",
      eq(r1.experimentalWeapons, ["laser-rifle", "exo-suit"]),
      JSON.stringify(r1.experimentalWeapons));
    check(p + "the delay counter is clamped", r1.delayCounters === 0, r1.delayCounters);
    check(p + "the level survives as a boolean", r1.expert === true, r1.expert);
    /* Hiding is not clearing: the expert-only fields have to survive a sheet
       that is currently standard, or toggling by accident would cost data. */
    const standard = def.normalize({
      expert: false,
      players: [{ hero: "Echo", hp: 7, obligations: ["martial-law"] }],
    });
    check(p + "a standard sheet keeps its hidden hit points",
      standard.players[0].hp === 7, standard.players[0].hp);
    check(p + "a standard sheet keeps its hidden obligations",
      eq(standard.players[0].obligations, ["martial-law"]),
      JSON.stringify(standard.players[0].obligations));
    /* Neither an array nor a string, so there is nothing to read as a list —
       an empty one is the honest answer. */
    check(p + "a bare number yields no list at all", eq(r1.removed, []),
      JSON.stringify(r1.removed));

    /* This sheet has no free-text notes, so an arriving one has nowhere to go. */
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);
  }

  if (def.id === "mad-titans-shadow") {
    /* The generic fixture feeds `scenarios` and `removed`, which this sheet does
       not have, and MC60's flag names, which are not boxes on it. None of it may
       land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    /* Hiding is not clearing: the hit points have to survive a sheet that is
       currently standard, or toggling by accident would cost data. */
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Gamora", hp: 6 }] })
        .players[0].hp === 6);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    /* The leanest player card of them all: a name and a number, plus the
       deck link every campaign now carries. */
    check(p + "a player carries a hero, a deck and hit points, nothing else",
      eq(Object.keys(once.players[0]).sort(), ["deck", "hero", "hp"]),
      JSON.stringify(Object.keys(once.players[0])));

    /* Nine boxes, every one present as a real boolean. A missing key would read
       as unticked on screen and then be written back on the next save, which is
       how a box silently disappears from a stored sheet. */
    const NINE = ["blackSwan", "cosmo", "infinityStones1B", "nornStone", "odin",
                  "securityBreach", "shawarma", "systemShock", "towerDamaged"];
    check(p + "all nine boxes exist",
      eq(Object.keys(empty.flags).sort(), NINE),
      JSON.stringify(Object.keys(empty.flags)));
    check(p + "they start unticked",
      Object.values(empty.flags).every((v) => v === false));
    check(p + "they survive a dirty read as booleans",
      Object.keys(once.flags).length === 9 &&
      Object.values(once.flags).every((v) => typeof v === "boolean"),
      JSON.stringify(once.flags));
    check(p + "a foreign flag is dropped", once.flags.trustEstablished === undefined);

    const ticked = def.normalize({ flags: { cosmo: 1, odin: "true", invented: true } });
    /* The tolerance coerceBool() documents, and only that: 1 and "true" are
       what hand-edited JSON and older exports carry, "yes" is not. */
    check(p + "a tolerant truthy box reads as ticked",
      ticked.flags.cosmo === true && ticked.flags.odin === true);
    check(p + "but an unrecognised truthy value is not a tick",
      def.normalize({ flags: { cosmo: "yes" } }).flags.cosmo === false);
    check(p + "an invented box is dropped", ticked.flags.invented === undefined);
    check(p + "and the boxes nobody touched stay unticked",
      ticked.flags.shawarma === false && ticked.flags.towerDamaged === false);
  }

  if (def.id === "sinister-motives") {
    /* The generic fixture feeds MC60's `scenarios`, `removed` and `flags`, none
       of which is a field on this sheet. None of it may land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    /* Hiding is not clearing: the hit points have to survive a sheet that is
       currently standard, or toggling by accident would cost data. */
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Ghost-Spider", hp: 6 }] })
        .players[0].hp === 6);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    /* The three "Reputation Track Reward" sections live on the player, so the
       key set says so — a parallel list would let a removed player shift the
       entries out from under the names. */
    check(p + "a player carries the identity, the hit points and three rewards",
      eq(Object.keys(once.players[0]).sort(),
        ["aspectAdvantage", "deck", "hero", "hp", "planningAhead", "shieldTech"]),
      JSON.stringify(Object.keys(once.players[0])));
    check(p + "hero trimmed, hp clamped",
      once.players[0].hero === "Daredevil" && once.players[0].hp === 99,
      once.players[0].hero + "/" + once.players[0].hp);
    check(p + "a blank hit point field stays null",
      def.normalize({ players: [{ hp: "" }] }).players[0].hp === null);

    /* The reputation is the only state here that page 2 does not print, and
       everything the panel says about what is unlocked is derived from it — so
       an out-of-range number must be pulled back onto the track, not stored. */
    check(p + "the reputation starts blank", empty.reputation === null);
    check(p + "a blank reputation stays null",
      def.normalize({ reputation: "" }).reputation === null);
    check(p + "the reputation is clamped to the length of the track",
      def.normalize({ reputation: "99" }).reputation === 35 &&
      def.normalize({ reputation: -3 }).reputation === 0,
      JSON.stringify([def.normalize({ reputation: "99" }).reputation,
        def.normalize({ reputation: -3 }).reputation]));
    check(p + "an unreadable reputation reads as blank, not as zero",
      def.normalize({ reputation: "nope" }).reputation === null);
    /* The final score is a place on the track and shares its range; Waking
       Nightmare is a scenario tally and does not, so a value above the track's
       length has to survive there and be pulled back here. */
    check(p + "the final score is bounded by the track",
      def.normalize({ finalScore: 999 }).finalScore === 35 &&
      def.normalize({ finalScore: -1 }).finalScore === 0);
    check(p + "but Waking Nightmare is not",
      def.normalize({ wakingNightmare: 40 }).wakingNightmare === 40 &&
      def.normalize({ wakingNightmare: 999 }).wakingNightmare === 99,
      JSON.stringify([def.normalize({ wakingNightmare: 40 }).wakingNightmare,
        def.normalize({ wakingNightmare: 999 }).wakingNightmare]));

    /* Two of the three named card sections ask WHICH cards, so they are sets
       and start out as nothing at all. Osborn Tech asks which card came in on
       which rung, so it keeps one cell per rung — three of them, and that
       number is derived in the module from the rungs that take a card, not
       written down a second time. A missing cell would read as empty on screen
       and then be written back on the next save, which is how a cell silently
       disappears from a stored sheet. */
    check(p + "the two sets start out as nothing at all",
      eq(empty.communityService, []) && eq(empty.lastOnesStanding, []),
      JSON.stringify([empty.communityService, empty.lastOnesStanding]));
    check(p + "Osborn Tech has one cell per rung that takes a card",
      empty.osbornTech.length === 3, empty.osbornTech.length);
    check(p + "and its cells start empty",
      empty.osbornTech.every((v) => v === ""));

    /* A fixture of the sheet's own fields: unknown slugs, repeats within a
       section, a repeat across two players, a too-long list and a too-short
       one. The generic fixture above touches none of these. */
    const dirtySm = {
      players: [
        { hero: "Ghost-Spider", hp: "500", shieldTech: "laser-goggles",
          aspectAdvantage: "  Enhanced Reflexes  ",
          planningAhead: "y".repeat(500) },
        { hero: "Spider-Man", shieldTech: "laser-goggles",   // already taken
          aspectAdvantage: 7, planningAhead: null },
        { hero: "Venom", shieldTech: "not-a-card" },
        "not even an object",
      ],
      expert: 1,
      reputation: 13,
      /* An unknown slug, a repeat, and a value that is not a string at all —
         and deliberately in the wrong order, because a set comes back in the
         pool's order rather than the order it arrived in. */
      communityService: ["cat-in-a-tree", "made-up", "cat-in-a-tree",
                         "off-the-rails", "rubble-rescue"],
      wakingNightmare: "4",
      lastOnesStanding: ["vulture", 7, "electro"],
      finalScore: "28",
      osbornTech: ["tracking-display", "arm-cannon", "tracking-display"],
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const m1 = def.normalize(dirtySm);
    check(p + "MC27 fixture is idempotent", eq(m1, def.normalize(m1)), JSON.stringify(m1));

    /* The two sets: unknown slugs out, duplicates out, and the survivors in
       the pool's own order — that ordering is what makes normalize a fixpoint.
       A blank in the input is simply not a slug, which is also why a sheet
       stored in the older cell shape reads correctly here. */
    check(p + "a set drops what it does not know and keeps pool order",
      eq(m1.communityService, ["cat-in-a-tree", "off-the-rails", "rubble-rescue"]),
      JSON.stringify(m1.communityService));
    check(p + "a card ticked twice is one entry",
      m1.communityService.filter((s) => s === "cat-in-a-tree").length === 1);
    check(p + "the second set behaves the same way",
      eq(m1.lastOnesStanding, ["electro", "vulture"]),
      JSON.stringify(m1.lastOnesStanding));

    /* Osborn Tech is the one that stays cells: the position says which rung the
       card came in on, so the row is NOT reordered — an unknown slug and a
       repeat empty their own cell and leave the rest where they were. */
    check(p + "an unknown Osborn Tech slug empties its cell, not the row",
      eq(def.normalize({ osbornTech: ["made-up", "arm-cannon"] }).osbornTech,
        ["", "arm-cannon", ""]),
      JSON.stringify(def.normalize({ osbornTech: ["made-up", "arm-cannon"] }).osbornTech));
    check(p + "a row longer than the sheet is cut to the printed cells",
      def.normalize({ osbornTech: ["arm-cannon", "ionic-boots", "kinetic-armor",
        "spiked-gauntlet"] }).osbornTech.length === 3);
    check(p + "a card recorded twice keeps only its first cell",
      eq(m1.osbornTech, ["tracking-display", "arm-cannon", ""]),
      JSON.stringify(m1.osbornTech));

    check(p + "the reputation and both scores survive the fixture",
      m1.reputation === 13 && m1.wakingNightmare === 4 && m1.finalScore === 28,
      JSON.stringify([m1.reputation, m1.wakingNightmare, m1.finalScore]));

    /* Each S.H.I.E.L.D. Tech upgrade exists once in the campaign. */
    check(p + "the same upgrade cannot go to two players",
      m1.players[0].shieldTech === "laser-goggles" && m1.players[1].shieldTech === "",
      JSON.stringify([m1.players[0].shieldTech, m1.players[1].shieldTech]));
    check(p + "an unknown upgrade slug is cleared",
      m1.players[2].shieldTech === "", m1.players[2].shieldTech);
    /* Free text, because the card comes from the player's own collection or
       deck — trimmed and capped like every other name field here. */
    check(p + "the free-text rewards are trimmed and capped",
      m1.players[0].aspectAdvantage === "Enhanced Reflexes" &&
      m1.players[0].planningAhead.length === 60,
      m1.players[0].aspectAdvantage + "/" + m1.players[0].planningAhead.length);
    /* Same tolerance every text field on every sheet has: a null is nothing,
       a number is its digits. Asserted here so a change to coerceText() shows
       up as a failing expectation rather than as quietly different data. */
    check(p + "a free-text reward tolerates a null and a number alike",
      m1.players[1].planningAhead === "" && m1.players[1].aspectAdvantage === "7",
      JSON.stringify([m1.players[1].aspectAdvantage, m1.players[1].planningAhead]));
  }

  if (def.id === "mutant-genesis") {
    /* The generic fixture feeds MC60's `scenarios`, MC21's `flags` and MC10's
       `removed`, none of which is a field on this sheet. None of it may land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    /* Hiding is not clearing: the hit points are the only field the sheet marks
       "(expert)", so they have to survive a sheet that is currently standard.
       They are still in the JSON export and in a share link. */
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Colossus", hp: 9 }] })
        .players[0].hp === 9);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    check(p + "hero trimmed, hp clamped",
      once.players[0].hero === "Daredevil" && once.players[0].hp === 99,
      once.players[0].hero + "/" + once.players[0].hp);
    check(p + "a blank hit point field stays null",
      def.normalize({ players: [{ hp: "" }] }).players[0].hp === null);
    /* The role and its marks live ON the player, so the key set says so: a
       parallel list keyed by index would shift every column up onto the wrong
       hero the moment a player is removed. */
    check(p + "a player carries the identity, the hit points, the role and its marks",
      eq(Object.keys(once.players[0]).sort(),
        ["deck", "hero", "hp", "role", "upgrades"]),
      JSON.stringify(Object.keys(once.players[0])));

    /* The twenty role upgrades by SLUG, not by label. Deliberate: CLAUDE.md
       warns against nailing an assertion to anything transient, and the slugs
       are the opposite of transient — they are the persisted keys, and this
       whole module rests on labels changing while keys do not. Pinning the
       labels would decay the moment the German printing is entered; pinning the
       slugs catches a role losing an upgrade, a slug being renamed, and a
       dropped role prefix, which would silently merge the four titles that
       appear under two roles. */
    const MG_ROLES = ["brawler", "commander", "defender", "peacekeeper"];
    const MG_UPGRADES = [
      "brawler-coup-de-grace", "brawler-swagger", "brawler-brazen-defense",
      "brawler-ferocious-attack", "brawler-war-cry",
      "commander-coup-de-grace", "commander-compassion", "commander-group-assault",
      "commander-shock-and-awe", "commander-improvisation",
      "defender-swagger", "defender-surprise", "defender-heroic-intervention",
      "defender-determined-defense", "defender-bodyguard",
      "peacekeeper-surprise", "peacekeeper-compassion", "peacekeeper-rescue-operation",
      "peacekeeper-mentorship", "peacekeeper-fortitude",
    ];
    /* One assertion pinning the exact set, the canonical order AND the
       unknown-slug drop at once — the input arrives reversed and salted. */
    check(p + "all twenty role upgrades are known, in table order",
      eq(def.normalize({ players: [{ upgrades:
        MG_UPGRADES.slice().reverse().concat(["made-up", 7, null]) }] })
        .players[0].upgrades, MG_UPGRADES));
    /* Five per role — the number the sheet does not print. It is trustworthy
       because three readings agree, and two of them are checkable here: the
       size of each role's set, and one grant at scenario 1 plus one for each
       printed side-scheme box. */
    check(p + "and exactly five per role",
      MG_ROLES.every((r) =>
        MG_UPGRADES.filter((s) => s.indexOf(r + "-") === 0).length === 5));
    check(p + "which is what the campaign can grant",
      1 + def.normalize({ sideSchemes: ["frightened-police", "enemy-of-my-enemy",
        "find-the-prisoners", "surprise-attack"] }).sideSchemes.length === 5);
    /* The four titles that appear under two roles are two different cards. */
    check(p + "the same title under two roles is two entries",
      def.normalize({ players: [{ upgrades:
        ["brawler-coup-de-grace", "commander-coup-de-grace"] }] })
        .players[0].upgrades.length === 2);

    /* THE regression test for the derived state: the role decides what is
       SHOWN, never what is stored. A mis-clicked dropdown must not cost five
       marks, and "each player must choose a different role" makes a swap — which
       has to pass through a moment with no role at all — a normal move. */
    check(p + "a mark outside the current role survives",
      eq(def.normalize({ players: [{ role: "commander",
        upgrades: ["brawler-war-cry"] }] }).players[0].upgrades,
        ["brawler-war-cry"]));
    check(p + "and so does one with no role at all",
      eq(def.normalize({ players: [{ role: "", upgrades: ["brawler-war-cry"] }] })
        .players[0].upgrades, ["brawler-war-cry"]));
    const badRole = def.normalize({ players: [{ role: "tank",
      upgrades: ["brawler-war-cry"] }] });
    check(p + "an unknown role is cleared without touching the marks",
      badRole.players[0].role === "" && badRole.players[0].upgrades.length === 1,
      JSON.stringify(badRole.players[0]));
    /* Each player a different role — and whoever loses that contest keeps their
       marks, or the mere order of an import would decide whose five survive. */
    const dupRole = def.normalize({ players: [
      { role: "brawler", upgrades: ["brawler-war-cry"] },
      { role: "brawler", upgrades: ["brawler-swagger"] }] });
    check(p + "two players cannot hold the same role",
      dupRole.players[0].role === "brawler" && dupRole.players[1].role === "",
      JSON.stringify([dupRole.players[0].role, dupRole.players[1].role]));
    check(p + "but the player who lost the role keeps their marks",
      eq(dupRole.players[1].upgrades, ["brawler-swagger"]));

    /* The two Future Past sections are shaped by what the sheet prints: no
       columns above, four columns below. */
    check(p + "the victory display is one set, not a grid",
      Array.isArray(empty.futurePastVictory) && eq(empty.futurePastVictory, []));
    check(p + "the deck grid always has the four printed columns",
      def.normalize({ futurePastDeck: [["nimrod"]] }).futurePastDeck.length === 4 &&
      def.normalize({ futurePastDeck: [[], [], [], [], ["nimrod"]] })
        .futurePastDeck.length === 4);
    check(p + "and its columns start empty",
      empty.futurePastDeck.every((col) => Array.isArray(col) && col.length === 0));
    /* No cross-column uniqueness, unlike MC27's Osborn Tech cells: a card
       recorded after scenario 1 is shuffled back into the encounter deck at
       scenario 2's setup, so deduplicating across columns would delete the
       campaign's normal case. */
    check(p + "the same card may stand in two scenarios' columns",
      eq(def.normalize({ futurePastDeck: [["nimrod"], ["nimrod"], [], []] }).futurePastDeck,
        [["nimrod"], ["nimrod"], [], []]));
    /* Within a column it is a set in pool order — that ordering is what makes
       normalize() a fixpoint — while the ROW is never sorted, because column 3
       means scenario 3. */
    check(p + "a column drops what it does not know and keeps pool order",
      eq(def.normalize({ futurePastDeck: [["nano-sentinel-tech", "made-up",
        "bastion", "bastion"]] }).futurePastDeck[0],
        ["bastion", "nano-sentinel-tech"]));
    check(p + "a card in column 3 stays in column 3",
      eq(def.normalize({ futurePastDeck: [[], [], ["nimrod"], []] }).futurePastDeck,
        [[], [], ["nimrod"], []]));

    /* Jubilee: the boxes the sheet prints and no others — one for scenario 2,
       two each for scenarios 3 and 4. */
    const MG_JUBILEE = ["s2InPlay", "s3InPlay", "s3Removed", "s4InPlay", "s4Removed"];
    check(p + "all five printed Jubilee boxes exist as real booleans",
      eq(Object.keys(empty.jubilee).sort(), MG_JUBILEE.slice().sort()) &&
      MG_JUBILEE.every((k) => empty.jubilee[k] === false),
      JSON.stringify(empty.jubilee));
    check(p + "an invented Jubilee box is dropped",
      def.normalize({ jubilee: { s5InPlay: true } }).jubilee.s5InPlay === undefined);
    /* The two boxes of a scenario are read independently: a sheet that
       contradicts itself keeps both, because which one was meant is not ours to
       guess and picking a winner would destroy the other. The lock on screen is
       one-sided for the same reason. */
    const bothJub = def.normalize({ jubilee: { s3InPlay: 1, s3Removed: "true" } });
    check(p + "a contradicting sheet keeps both boxes",
      bothJub.jubilee.s3InPlay === true && bothJub.jubilee.s3Removed === true);

    /* A fixture of the sheet's own fields: unknown slugs, repeats within a
       section, a role taken twice, a grid too long and a column that is not a
       list at all, and marks belonging to two different roles on one player. */
    const dirtyMg = {
      players: [
        { hero: "  Colossus  ", hp: "500", role: "brawler",
          upgrades: ["brawler-war-cry", "made-up", "brawler-war-cry",
                     "defender-bodyguard", "brawler-coup-de-grace"] },
        { hero: "Shadowcat", role: "brawler", upgrades: "not a list" },  // role taken
        { hero: "x".repeat(500), role: 7, upgrades: [null, 42] },
        "not even an object",
      ],
      expert: 1,
      sideSchemes: ["surprise-attack", "made-up", "surprise-attack", "frightened-police"],
      futurePastVictory: ["nano-sentinel-tech", "nimrod", "nimrod"],
      futurePastDeck: [["bastion", "bastion"], "not a list", ["made-up"], [], ["nimrod"]],
      jubilee: { s2InPlay: "true", s4Removed: 1, invented: true },
      captiveAllies: ["wolfsbane", 7, "rictor"],
      removedAllies: ["  keep  ", "", null, "~struck", 42],
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const g1 = def.normalize(dirtyMg);
    check(p + "MC32 fixture is idempotent", eq(g1, def.normalize(g1)), JSON.stringify(g1));
    check(p + "a set drops what it does not know and keeps pool order",
      eq(g1.sideSchemes, ["frightened-police", "surprise-attack"]) &&
      eq(g1.futurePastVictory, ["nimrod", "nano-sentinel-tech"]) &&
      eq(g1.captiveAllies, ["rictor", "wolfsbane"]),
      JSON.stringify([g1.sideSchemes, g1.futurePastVictory, g1.captiveAllies]));
    check(p + "a card ticked twice is one entry",
      g1.futurePastDeck[0].length === 1 && g1.futurePastVictory.length === 2);
    check(p + "a column that is not a list reads as empty, and the row keeps its length",
      eq(g1.futurePastDeck, [["bastion"], [], [], []]),
      JSON.stringify(g1.futurePastDeck));
    check(p + "the fixture's marks survive across two roles",
      eq(g1.players[0].upgrades,
        ["brawler-coup-de-grace", "brawler-war-cry", "defender-bodyguard"]),
      JSON.stringify(g1.players[0].upgrades));
    check(p + "an unusable upgrade list is simply no marks",
      eq(g1.players[1].upgrades, []) && eq(g1.players[2].upgrades, []));
    check(p + "a role held twice is cleared on the later player",
      g1.players[0].role === "brawler" && g1.players[1].role === "" &&
      g1.players[2].role === "",
      JSON.stringify([g1.players[0].role, g1.players[1].role, g1.players[2].role]));
    /* Free text, because these allies come out of the players' own decks —
       trimmed, blanks dropped, and a "~" kept because it is the strike marker. */
    check(p + "the free-text ally list is trimmed and blanks dropped",
      eq(g1.removedAllies, ["keep", "~struck", "42"]),
      JSON.stringify(g1.removedAllies));
  }

  if (def.id === "next-evolution") {
    /* The generic fixture feeds MC60's `scenarios`, MC21's `flags` and MC10's
       `removed`, none of which is a field on this sheet. None of it may land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    /* Hiding is not clearing. This sheet does NOT print "(expert)" next to the
       hit points the way MC32's does — the rulebook is what records them at
       expert level only — so the gate is easy to mistake for a bug and this is
       the assertion that says it is not. */
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Cable", hp: 9 }] })
        .players[0].hp === 9);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    check(p + "hero trimmed, hp clamped",
      once.players[0].hero === "Daredevil" && once.players[0].hp === 99,
      once.players[0].hero + "/" + once.players[0].hp);
    check(p + "a blank hit point field stays null",
      def.normalize({ players: [{ hp: "" }] }).players[0].hp === null);
    /* Nothing else hangs off a player here: no role, no upgrades, no
       obligations. The sheet prints an identity and a number per player; the
       deck is the app's own addition and is on every campaign. */
    check(p + "a player carries the identity, the deck and the hit points, nothing else",
      eq(Object.keys(once.players[0]).sort(), ["deck", "hero", "hp"]),
      JSON.stringify(Object.keys(once.players[0])));

    /* The seven Marauder villains by SLUG, not by label: the slugs are the
       persisted keys and the labels are still to be translated. Pinning the set
       catches a villain going missing and a slug being renamed. */
    const NE_MARAUDERS = ["arclight", "blockbuster", "chimera", "greycrow",
      "harpoon", "riptide", "vertigo"];
    check(p + "the marauder row is always three slots",
      eq(empty.marauders, ["", "", ""]) &&
      def.normalize({ marauders: ["greycrow"] }).marauders.length === 3 &&
      def.normalize({ marauders: NE_MARAUDERS }).marauders.length === 3,
      JSON.stringify(def.normalize({ marauders: ["greycrow"] }).marauders));
    /* Three, and the two readings that agree on it: the sheet prints three
       numbered lines, and scenario #1 is won by defeating three of the seven. */
    check(p + "out of seven printed villains", NE_MARAUDERS.length === 7);
    /* The row is NEVER sorted — line 2 means the second villain written down —
       which is what separates this from a set like MC32's. */
    check(p + "and the row keeps the order it was given",
      eq(def.normalize({ marauders: ["vertigo", "arclight", "riptide"] }).marauders,
        ["vertigo", "arclight", "riptide"]));
    check(p + "an unknown villain leaves the slot empty",
      eq(def.normalize({ marauders: ["made-up", "harpoon", 7] }).marauders,
        ["", "harpoon", ""]));
    check(p + "the same villain twice keeps only the first slot",
      eq(def.normalize({ marauders: ["harpoon", "harpoon", "chimera"] }).marauders,
        ["harpoon", "", "chimera"]));
    check(p + "every printed villain is selectable",
      NE_MARAUDERS.every((slug) =>
        def.normalize({ marauders: [slug] }).marauders[0] === slug),
      NE_MARAUDERS.filter((slug) =>
        def.normalize({ marauders: [slug] }).marauders[0] !== slug).join());

    /* Two numbers, and both blank on a fresh sheet: an empty box means "nothing
       recorded yet", which is not the same statement as nought. */
    check(p + "morlocks saved starts blank and clamps",
      empty.morlocksSaved === null &&
      def.normalize({ morlocksSaved: "" }).morlocksSaved === null &&
      def.normalize({ morlocksSaved: 500 }).morlocksSaved === 99 &&
      def.normalize({ morlocksSaved: -3 }).morlocksSaved === 0 &&
      def.normalize({ morlocksSaved: "2" }).morlocksSaved === 2,
      JSON.stringify(def.normalize({ morlocksSaved: 500 }).morlocksSaved));
    /* Exactly two slots, because the sheet prints exactly two lines — scenario
       3 and scenario 4. Slot 0 is scenario 3, so the row is never sorted and
       never shortened. */
    check(p + "hope's damage is always two slots",
      eq(empty.hopeDamage, [null, null]) &&
      def.normalize({ hopeDamage: [1] }).hopeDamage.length === 2 &&
      def.normalize({ hopeDamage: [1, 2, 3, 4] }).hopeDamage.length === 2,
      JSON.stringify(def.normalize({ hopeDamage: [1] }).hopeDamage));
    check(p + "and each slot clamps on its own",
      eq(def.normalize({ hopeDamage: ["", 500] }).hopeDamage, [null, 99]),
      JSON.stringify(def.normalize({ hopeDamage: ["", 500] }).hopeDamage));

    /* The grid is rebuilt from the printed table every time, so it always has
       the six printed rows in the printed order however many arrived. */
    check(p + "the grid always has the six printed rows",
      empty.schemes.length === 6 &&
      def.normalize({ schemes: [{ scenario: 1 }] }).schemes.length === 6 &&
      def.normalize({ schemes: [{}, {}, {}, {}, {}, {}, {}, {}] }).schemes.length === 6,
      def.normalize({ schemes: [{ scenario: 1 }] }).schemes.length);
    check(p + "and a fresh row is unchosen and unearned",
      empty.schemes.every((row) => row.scenario === null && row.earned === false));
    check(p + "a row carries the chosen scenario and the earned box, nothing else",
      eq(Object.keys(empty.schemes[0]).sort(), ["earned", "scenario"]),
      JSON.stringify(Object.keys(empty.schemes[0])));
    /* Six printed rows against five scenarios: one row must stay empty at the
       end, which is why the choice is a pool of five rather than a tick. */
    check(p + "six rows for five scenarios",
      def.normalize({ schemes: [{ scenario: 5 }] }).schemes[0].scenario === 5 &&
      def.normalize({ schemes: [{ scenario: 6 }] }).schemes[0].scenario === 5 &&
      def.normalize({ schemes: [{ scenario: 0 }] }).schemes[0].scenario === 1 &&
      def.normalize({ schemes: [{ scenario: "" }] }).schemes[0].scenario === null);
    check(p + "an invented row key is dropped",
      def.normalize({ schemes: [{ scenario: 1, invented: true }] })
        .schemes[0].invented === undefined);
    check(p + "a tolerant truthy earned box reads as ticked, and \"yes\" does not",
      def.normalize({ schemes: [{ earned: "true" }] }).schemes[0].earned === true &&
      def.normalize({ schemes: [{ earned: "yes" }] }).schemes[0].earned === false);

    /* THE regression test for this sheet. Each scenario picks one scheme, so a
       scenario in two rows cannot stand — the later row loses it, first in row
       order wins. And the row that loses KEEPS ITS TICK: otherwise the mere
       order two rows arrived in an import would decide whose record survives.
       What is left is a contradiction, and paintSchemes() names it and leaves
       the box operable instead of resolving it. */
    const neDup = def.normalize({ schemes: [
      { scenario: 3, earned: true }, { scenario: 3, earned: true }] });
    check(p + "a scenario chosen twice is cleared on the later row",
      neDup.schemes[0].scenario === 3 && neDup.schemes[1].scenario === null,
      JSON.stringify([neDup.schemes[0].scenario, neDup.schemes[1].scenario]));
    check(p + "but that row keeps its earned box",
      neDup.schemes[1].earned === true);

    const dirtyNe = {
      players: [
        { hero: "  Cable  ", hp: "500" },
        { hero: "x".repeat(500), hp: "" },
        "not even an object",
        { hero: "Domino", hp: 11 },
        { hero: "one too many", hp: 3 },
      ],
      expert: 1,
      marauders: ["riptide", "riptide", "made-up", "vertigo"],
      morlocksSaved: "  4  ",
      hopeDamage: ["2", null, 9],
      schemes: [
        { scenario: "2", earned: "true" },
        "not an object",
        { scenario: 2, earned: 1 },
        { scenario: 99, earned: "yes" },
        {},
        { scenario: null, earned: true },
        { scenario: 1 },
      ],
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const n1 = def.normalize(dirtyNe);
    check(p + "MC40 fixture is idempotent", eq(n1, def.normalize(n1)), JSON.stringify(n1));
    check(p + "the fixture keeps four players and clamps them",
      n1.players.length === 4 && n1.players[0].hero === "Cable" &&
      n1.players[0].hp === 99 && n1.players[1].hp === null,
      JSON.stringify(n1.players));
    check(p + "the fixture's marauder row drops the repeat and the unknown",
      eq(n1.marauders, ["riptide", "", ""]), JSON.stringify(n1.marauders));
    check(p + "the fixture's numbers are parsed and the row cut to two",
      n1.morlocksSaved === 4 && eq(n1.hopeDamage, [2, null]),
      JSON.stringify([n1.morlocksSaved, n1.hopeDamage]));
    check(p + "the fixture's grid is six rows, the repeat cleared, the tick kept",
      n1.schemes.length === 6 &&
      eq(n1.schemes.map((r) => r.scenario), [2, null, null, 5, null, null]) &&
      eq(n1.schemes.map((r) => r.earned), [true, false, true, false, false, true]),
      JSON.stringify(n1.schemes));
  }

  if (def.id === "age-of-apocalypse") {
    /* The generic fixture feeds MC60's `scenarios`, MC21's `flags` and MC10's
       `removed`, none of which is a field on this sheet. None of it may land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);
    /* And not MC40's grid either. That one is close enough in shape to this
       table — printed rows, printed read-only columns, a box at the end — that
       a field copied across would be easy to miss. */
    check(p + "no schemes key on this sheet",
      def.normalize({ schemes: [{ scenario: 1, earned: true }] }).schemes === undefined);

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: 1 }).expert === true &&
      def.normalize({ expert: "true" }).expert === true);
    check(p + "and anything else reads as standard",
      def.normalize({ expert: "no" }).expert === false &&
      def.normalize({ expert: null }).expert === false);
    /* The whole point of the gate: standard level HIDES the hit points, so a
       standard sheet must still be able to carry them. */
    check(p + "a standard sheet still carries hit points",
      def.normalize({ expert: false, players: [{ hero: "Bishop", hp: 7 }] })
        .players[0].hp === 7);

    check(p + "a fresh sheet has exactly one player", empty.players.length === 1);
    check(p + "a player carries the identity, the deck and the hit points, nothing else",
      eq(Object.keys(empty.players[0]).sort(), ["deck", "hero", "hp"]),
      JSON.stringify(Object.keys(empty.players[0])));

    /* The table is rebuilt from the printed rows every time, so it always has
       the four the sheet prints — the fifth mission, Protect the Professor, is
       reserved for scenario #5 and is not printed. */
    check(p + "the table always has the four printed rows",
      empty.missions.length === 4 &&
      def.normalize({ missions: [{ defeated: true }] }).missions.length === 4 &&
      def.normalize({ missions: [{}, {}, {}, {}, {}, {}] }).missions.length === 4,
      def.normalize({ missions: [{}, {}, {}, {}, {}, {}] }).missions.length);
    check(p + "and a fresh row is undecided, i.e. the mission is available",
      empty.missions.every((row) => row.defeated === false && row.notDefeated === false));
    check(p + "a row carries the two outcomes and nothing else",
      eq(Object.keys(empty.missions[0]).sort(), ["defeated", "notDefeated"]),
      JSON.stringify(Object.keys(empty.missions[0])));
    check(p + "an invented row key is dropped",
      def.normalize({ missions: [{ defeated: true, invented: true }] })
        .missions[0].invented === undefined);
    check(p + "a tolerant truthy outcome reads as ticked, and \"yes\" does not",
      def.normalize({ missions: [{ defeated: "true" }] }).missions[0].defeated === true &&
      def.normalize({ missions: [{ defeated: "yes" }] }).missions[0].defeated === false);
    /* Rows are positional and never sorted: the row order is the printed one,
       so an outcome has to stay on the row it arrived on. */
    const aoaOrder = def.normalize({ missions: [
      { defeated: true }, {}, { notDefeated: true }, {}] });
    check(p + "an outcome stays on the row it arrived on",
      eq(aoaOrder.missions.map((r) => r.defeated), [true, false, false, false]) &&
      eq(aoaOrder.missions.map((r) => r.notDefeated), [false, false, true, false]),
      JSON.stringify(aoaOrder.missions));

    /* THE regression test for this sheet. A mission is either defeated or not,
       so both at once is a contradiction — and normalize() deliberately KEEPS
       it rather than picking a winner: which of the two was meant is not ours
       to guess, and dropping one would overwrite a record instead of flagging
       it. paintMissions() names it and leaves both boxes operable. */
    const aoaBoth = def.normalize({ missions: [{ defeated: true, notDefeated: true }] });
    check(p + "both outcomes on one row survive normalize",
      aoaBoth.missions[0].defeated === true && aoaBoth.missions[0].notDefeated === true,
      JSON.stringify(aoaBoth.missions[0]));
    check(p + "and the contradiction does not spread to the other rows",
      aoaBoth.missions.slice(1).every((r) => !r.defeated && !r.notDefeated),
      JSON.stringify(aoaBoth.missions));

    /* The five printed minions, pinned BY SLUG rather than by name: the slug is
       what is persisted, the name is what a retranslation may change. */
    const AOA_OVERSEERS = ["mister-sinister", "the-shadow-king", "abyss",
      "sugar-man", "mikhail-rasputin"];
    check(p + "the five printed minions are the five keys, in printed order",
      eq(Object.keys(empty.overseers), AOA_OVERSEERS),
      Object.keys(empty.overseers).join());
    check(p + "and every one of them starts available",
      AOA_OVERSEERS.every((slug) => empty.overseers[slug] === false));
    check(p + "an invented minion is dropped",
      def.normalize({ overseers: { "made-up": true } }).overseers["made-up"] === undefined);
    check(p + "a minion the file does not mention reads as available",
      def.normalize({ overseers: { abyss: true } }).overseers["sugar-man"] === false);
    check(p + "a tolerant truthy strike reads as struck, and \"yes\" does not",
      def.normalize({ overseers: { abyss: 1 } }).overseers.abyss === true &&
      def.normalize({ overseers: { abyss: "yes" } }).overseers.abyss === false);
    check(p + "a list where the map belongs leaves every minion available",
      eq(def.normalize({ overseers: ["abyss"] }).overseers, empty.overseers),
      JSON.stringify(def.normalize({ overseers: ["abyss"] }).overseers));

    const dirtyAoa = {
      players: [
        { hero: "  Bishop  ", hp: "500" },
        { hero: "x".repeat(500), hp: "" },
        "not even an object",
        { hero: "Magik", hp: 11 },
        { hero: "one too many", hp: 3 },
      ],
      expert: 1,
      missions: [
        { defeated: "true", notDefeated: 0 },
        "not an object",
        { defeated: 1, notDefeated: "yes" },
        { notDefeated: true, invented: "dropped" },
        { defeated: true },
      ],
      overseers: { abyss: "true", "sugar-man": 0, "made-up": true },
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      schemes: [{ scenario: 1, earned: true }],
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const a1 = def.normalize(dirtyAoa);
    check(p + "MC45 fixture is idempotent", eq(a1, def.normalize(a1)), JSON.stringify(a1));
    check(p + "the fixture keeps four players and clamps them",
      a1.players.length === 4 && a1.players[0].hero === "Bishop" &&
      a1.players[0].hp === 99 && a1.players[1].hp === null,
      JSON.stringify(a1.players));
    check(p + "the fixture's table is four rows and the fifth is gone",
      a1.missions.length === 4 &&
      eq(a1.missions.map((r) => r.defeated), [true, false, true, false]) &&
      eq(a1.missions.map((r) => r.notDefeated), [false, false, false, true]),
      JSON.stringify(a1.missions));
    check(p + "the fixture's minions keep the five printed keys only",
      eq(Object.keys(a1.overseers), AOA_OVERSEERS) &&
      a1.overseers.abyss === true && a1.overseers["sugar-man"] === false,
      JSON.stringify(a1.overseers));
  }

  if (def.id === "galaxys-most-wanted") {
    /* The generic fixture feeds MC60's `scenarios`, MC21's `flags` and MC10's
       `removed`, none of which is a field on this sheet. None of it may land.
       `removed` is the one worth naming: this sheet HAS two free-text card
       lists, so a stray one is easy not to notice. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);
    /* And there is no fifth scenario anywhere in the shape: Ronan does not
       appear on the printed sheet, so nothing here may grow a slot for him. */
    check(p + "the sheet has no scenario slots at all",
      eq(Object.keys(empty).sort(),
        ["artifacts", "evasion", "expert", "headhunter", "players", "powerStone"]),
      Object.keys(empty).join());

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: 1 }).expert === true &&
      def.normalize({ expert: "true" }).expert === true);
    check(p + "and anything else reads as standard",
      def.normalize({ expert: "no" }).expert === false &&
      def.normalize({ expert: null }).expert === false);
    /* The whole point of the gate: standard level HIDES the hit points, so a
       standard sheet must still be able to carry them. */
    check(p + "a standard sheet still carries hit points",
      def.normalize({ expert: false, players: [{ hero: "Groot", hp: 7 }] })
        .players[0].hp === 7);
    /* And the units are NOT behind that gate: they are earned at both levels,
       so switching to standard must not take them with the hit points. */
    check(p + "a standard sheet keeps its units",
      def.normalize({ expert: false, players: [{ hero: "Groot", unitsEarned: 5 }] })
        .players[0].unitsEarned === 5);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);
    check(p + "a player carries exactly the six fields the sheet asks for",
      eq(Object.keys(empty.players[0]).sort(),
        ["collection", "deck", "hero", "hp", "market", "unitsEarned"]),
      JSON.stringify(Object.keys(empty.players[0])));
    check(p + "units earned are clamped like hit points",
      def.normalize({ players: [{ unitsEarned: "500" }, { unitsEarned: -4 },
        { unitsEarned: "" }] })
        .players.map((pl) => pl.unitsEarned).join() === "99,0,");
    /* What is left is DERIVED and must never be stored: two numbers that can
       disagree are exactly what this change was meant to get rid of. */
    check(p + "the unspent balance is not a stored field",
      def.normalize({ players: [{ unitsEarned: 5, unitsLeft: 3, units: 3 }] })
        .players[0].unitsLeft === undefined &&
      def.normalize({ players: [{ unitsEarned: 5, units: 3 }] })
        .players[0].units === undefined);

    /* THE migration. Version 1 stored the printed field — `units` was the
       UNSPENT balance — and version 2 stores what was earned. Read as a v2
       sheet without conversion, every v1 player would be understated by
       whatever they had already spent. The conversion is exact rather than a
       guessed default, because unspent plus spent IS earned and the cards are
       recorded right there: Grapple 2 + Onrush 5 = 7 spent, so 4 unspent means
       11 earned. Pinned by cost rather than by name, since the card names are
       still being translated. */
    const gmwV1 = def.normalize(def.migrate(
      { players: [{ hero: "Groot", units: 4, market: ["grapple", "onrush"] }] }, 1));
    check(p + "a v1 unspent balance migrates to the units earned",
      gmwV1.players[0].unitsEarned === 11, gmwV1.players[0].unitsEarned);
    check(p + "and the old key does not survive the trip",
      gmwV1.players[0].units === undefined);
    /* A player who recorded no balance gets none: adding up their cards would
       invent an income they never wrote down. */
    check(p + "a v1 player with no balance recorded keeps none",
      def.normalize(def.migrate(
        { players: [{ hero: "Groot", market: ["grapple"] }] }, 1))
        .players[0].unitsEarned === null);
    check(p + "migrating a v1 sheet is idempotent once normalized",
      eq(gmwV1, def.normalize(gmwV1)), JSON.stringify(gmwV1.players[0]));
    /* And it leaves a current sheet exactly as it found it. */
    check(p + "migrate leaves a current state alone",
      eq(def.normalize(def.migrate(JSON.parse(JSON.stringify(empty)), def.stateVersion)),
        empty));

    /* The 28 Market cards, pinned BY SLUG rather than by name: the slug is what
       is persisted, and 23 of the names are still waiting for a German
       printing, so pinning a label here would break on the day one arrives. */
    const GMW_MARKET_SAMPLE = ["brainstorm", "contingency-plan", "in-harms-way",
      "armor-plating", "navigation-column", "triple-threat"];
    check(p + "a fresh player has bought nothing",
      eq(empty.players[0].market, []) && eq(empty.players[0].collection, []));
    check(p + "known market slugs survive and unknown ones do not",
      eq(def.normalize({ players: [{ market: GMW_MARKET_SAMPLE.concat(["made-up"]) }] })
        .players[0].market, GMW_MARKET_SAMPLE),
      JSON.stringify(def.normalize({ players: [{ market: ["made-up"] }] }).players[0].market));
    check(p + "a repeat inside one player collapses to one",
      eq(def.normalize({ players: [{ market: ["grapple", "grapple", "onrush"] }] })
        .players[0].market, ["grapple", "onrush"]));
    /* A row added but never filled in is stored as "" while the sheet is open,
       because a select put back to its placeholder has no blur to remove it on.
       It is not a record, so it does not come back. */
    check(p + "an empty market row is not a record",
      eq(def.normalize({ players: [{ market: ["grapple", ""] }] })
        .players[0].market, ["grapple"]));
    /* THE regression test for this sheet: "Only one copy of each card from The
       Market ... for the players as a group." Resolved in player order so the
       outcome depends on the sheet and not on render order. */
    const gmwShared = def.normalize({ players: [
      { market: ["grapple", "onrush"] },
      { market: ["onrush", "safeguard"] },
      { market: ["grapple"] }] });
    check(p + "a market card claimed twice stays with the first player",
      eq(gmwShared.players[0].market, ["grapple", "onrush"]) &&
      eq(gmwShared.players[1].market, ["safeguard"]) &&
      eq(gmwShared.players[2].market, []),
      JSON.stringify(gmwShared.players.map((pl) => pl.market)));
    /* The order of a purchase list is not meaningful, so it is also not
       canonicalised: what arrived is what stays, or rows would jump around
       under the reader between one load and the next. */
    check(p + "a market list keeps the order it arrived in",
      eq(def.normalize({ players: [{ market: ["triple-threat", "brainstorm"] }] })
        .players[0].market, ["triple-threat", "brainstorm"]));
    check(p + "the collection is free text and keeps its entries",
      eq(def.normalize({ players: [{ collection: ["  Enhanced Reflexes  ", "", null, "~done"] }] })
        .players[0].collection, ["  Enhanced Reflexes  ", "~done"]),
      JSON.stringify(def.normalize({ players: [{ collection: ["  x  ", ""] }] })
        .players[0].collection));

    /* The four printed side schemes, by slug, and as a SET: the sheet numbers
       four lines but the number carries nothing, so the stored order is the
       printed one however the boxes were ticked. */
    const GMW_ARTIFACTS = ["hujahdarian-monarch-egg", "magical-teapot",
      "philosophers-stone", "crystal-ball"];
    check(p + "a fresh sheet has recorded no artifacts", eq(empty.artifacts, []));
    check(p + "artifacts come back in printed order, whatever order they arrived in",
      eq(def.normalize({ artifacts: ["crystal-ball", "magical-teapot"] }).artifacts,
        ["magical-teapot", "crystal-ball"]));
    check(p + "all four fit, and an invented one does not",
      eq(def.normalize({ artifacts: GMW_ARTIFACTS.concat(["made-up"]) }).artifacts,
        GMW_ARTIFACTS));
    check(p + "a repeated artifact collapses to one",
      eq(def.normalize({ artifacts: ["magical-teapot", "magical-teapot"] }).artifacts,
        ["magical-teapot"]));
    check(p + "a map where the list belongs records nothing",
      eq(def.normalize({ artifacts: { "magical-teapot": true } }).artifacts, []));

    /* Power Stone Control stores a SEAT, not a name. An index past the end of
       the player list is not a player, so it is not a record either. */
    check(p + "nobody holds the Power Stone on a fresh sheet", empty.powerStone === null);
    check(p + "a seat that exists is kept",
      def.normalize({ players: [{}, {}], powerStone: 1 }).powerStone === 1);
    /* Dropped rather than clamped, and that is the point: clamping 3 down to 0
       on a one-player sheet would invent a record instead of discarding a
       broken one. Same for a negative index. */
    check(p + "a seat past the end of the player list is dropped",
      def.normalize({ players: [{}], powerStone: 3 }).powerStone === null,
      def.normalize({ players: [{}], powerStone: 3 }).powerStone);
    check(p + "a negative seat is not a seat",
      def.normalize({ players: [{}, {}], powerStone: -1 }).powerStone === null);
    /* And a player removed by the four-player cap takes the reference with
       them, because normalize() reads the seat AFTER the cap. */
    check(p + "a seat belonging to a fifth player is dropped with them",
      def.normalize({ players: [{}, {}, {}, {}, {}], powerStone: 4 }).powerStone === null);
    check(p + "and nothing recorded stays nothing",
      def.normalize({ powerStone: "" }).powerStone === null &&
      def.normalize({ powerStone: "gamora" }).powerStone === null);

    check(p + "evasion counters start unrecorded, and empty is not zero",
      empty.evasion === null && def.normalize({ evasion: "" }).evasion === null);
    check(p + "evasion counters are clamped",
      def.normalize({ evasion: -2 }).evasion === 0 &&
      def.normalize({ evasion: "500" }).evasion === 99);

    /* The four printed scenario tiles, by slug and in printed order. There are
       four and not five: the sheet is subtitled "Victory for Scenarios #1 - 4",
       and scenario #5 has nothing to record. */
    const GMW_TILES = ["brotherhood", "infiltrate", "escape", "nebula"];
    check(p + "the four printed tiles are the four keys, in printed order",
      eq(Object.keys(empty.headhunter), GMW_TILES),
      Object.keys(empty.headhunter).join());
    check(p + "and every one of them starts unmarked",
      GMW_TILES.every((slug) => empty.headhunter[slug] === false));
    check(p + "an invented scenario is dropped",
      def.normalize({ headhunter: { ronan: true } }).headhunter.ronan === undefined);
    check(p + "a tolerant truthy mark reads as marked, and \"yes\" does not",
      def.normalize({ headhunter: { nebula: 1 } }).headhunter.nebula === true &&
      def.normalize({ headhunter: { nebula: "yes" } }).headhunter.nebula === false);
    check(p + "a list where the map belongs leaves every tile unmarked",
      eq(def.normalize({ headhunter: ["nebula"] }).headhunter, empty.headhunter));

    /* The market cards are the one table on this sheet whose German is open
       work, so the count is pinned: 28 is what the pool has, and a slug lost to
       a typo would otherwise only show up as a card nobody can pick. */
    const gmwAll = def.normalize({ players: [{ market: [
      "brainstorm", "by-any-means", "contingency-plan", "in-defiance",
      "calculate-the-odds", "creative-solution", "grapple", "wing-it",
      "close-call", "defy-danger", "in-harms-way", "take-the-fight-to-them",
      "armor-plating", "heavy-cannon", "hyper-thrusters", "reactor-core",
      "ardent-resolve", "onrush", "safeguard", "sure-gamble",
      "cargo-hold", "mounted-laser", "navigation-column", "targeting-screen",
      "grand-strategy", "power-unleashed", "tried-and-true", "triple-threat"] }] });
    check(p + "all 28 market slugs are real", gmwAll.players[0].market.length === 28,
      gmwAll.players[0].market.length);

    const dirtyGmw = {
      players: [
        { hero: "  Rocket Raccoon  ", hp: "500", unitsEarned: "7",
          market: ["grapple", "grapple", "made-up"], collection: ["  Aid  ", "", 42] },
        { hero: "x".repeat(500), hp: "", unitsEarned: -3,
          market: ["grapple", "onrush"], collection: "one\ntwo" },
        "not even an object",
        { hero: "Groot", hp: 11, unitsEarned: 0, market: "not a list" },
        { hero: "one too many", hp: 3, unitsEarned: 9 },
      ],
      expert: 1,
      artifacts: ["crystal-ball", "crystal-ball", "made-up", "magical-teapot"],
      powerStone: "2",
      evasion: "9",
      headhunter: { brotherhood: "true", nebula: 0, ronan: true },
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      removed: ["stray"],
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const g1 = def.normalize(dirtyGmw);
    check(p + "MC16 fixture is idempotent", eq(g1, def.normalize(g1)), JSON.stringify(g1));
    check(p + "the fixture keeps four players and clamps them",
      g1.players.length === 4 && g1.players[0].hero === "Rocket Raccoon" &&
      g1.players[0].hp === 99 && g1.players[0].unitsEarned === 7 &&
      g1.players[1].hp === null && g1.players[1].unitsEarned === 0,
      JSON.stringify(g1.players.map((pl) => [pl.hero, pl.hp, pl.unitsEarned])));
    check(p + "the fixture resolves the group rule in player order",
      eq(g1.players[0].market, ["grapple"]) &&
      eq(g1.players[1].market, ["onrush"]) &&
      eq(g1.players[3].market, []),
      JSON.stringify(g1.players.map((pl) => pl.market)));
    check(p + "the fixture splits a legacy collection string on newlines",
      eq(g1.players[1].collection, ["one", "two"]),
      JSON.stringify(g1.players[1].collection));
    check(p + "the fixture's artifacts are a printed-order set",
      eq(g1.artifacts, ["magical-teapot", "crystal-ball"]), JSON.stringify(g1.artifacts));
    check(p + "the fixture's seat and counters survive as numbers",
      g1.powerStone === 2 && g1.evasion === 9, g1.powerStone + "/" + g1.evasion);
    check(p + "the fixture's tiles keep the four printed keys only",
      eq(Object.keys(g1.headhunter), GMW_TILES) &&
      g1.headhunter.brotherhood === true && g1.headhunter.nebula === false,
      JSON.stringify(g1.headhunter));
  }

  if (def.id === "agents-of-shield") {
    /* The generic fixture feeds MC60's `scenarios`, MC21's `flags` and MC10's
       `removed`, none of which is a field on this sheet. None of it may land.
       `scenarios` is the one worth naming: this sheet has four scenario panels
       and a column per scenario, so a stray list of them would look plausible
       to a later reader. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "no removed key on this sheet", once.removed === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);
    /* And there is no crossed-out-rows field either, which is the whole point
       of the design: the 27 rows are painted from the nine cards and are stored
       nowhere. A key for them arriving from anywhere has to fall away. */
    check(p + "the crossed-out rows are not a stored field",
      def.normalize({ combos: { "chief-medical-officer-0": true } }).combos === undefined);
    check(p + "the sheet's shape is exactly what the paper holds",
      eq(Object.keys(empty).sort(),
        ["adaptoids", "captives", "evidence", "expert", "minions", "players",
          "secrets", "thunderbolts"]),
      Object.keys(empty).join());

    /* The level is a real boolean, and standard is the default: a sheet that
       says nothing is not an expert campaign. */
    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: 1 }).expert === true &&
      def.normalize({ expert: "true" }).expert === true);
    check(p + "and anything else reads as standard",
      def.normalize({ expert: "no" }).expert === false &&
      def.normalize({ expert: null }).expert === false);
    /* The whole point of the gate: standard level HIDES the hit points, so a
       standard sheet must still be able to carry them. */
    check(p + "a standard sheet still carries hit points",
      def.normalize({ expert: false, players: [{ hero: "Nick Fury", hp: 7 }] })
        .players[0].hp === 7);

    check(p + "a fresh sheet has exactly one player", empty.players.length === 1);
    check(p + "a player carries the identity, the deck and the hit points, nothing else",
      eq(Object.keys(empty.players[0]).sort(), ["deck", "hero", "hp"]),
      JSON.stringify(Object.keys(empty.players[0])));

    /* The counter table, pinned BY SLUG and BY LENGTH: three printed rows in
       printed order, four printed cells each, whatever arrives. */
    const AOS_BOARD = ["chief-medical-officer", "chief-surveillance-officer",
      "chief-tactical-officer"];
    check(p + "the counter table always has the three printed rows",
      eq(Object.keys(empty.secrets), AOS_BOARD), Object.keys(empty.secrets).join());
    check(p + "and every row is always four cells long",
      AOS_BOARD.every((slug) => empty.secrets[slug].length === 4));
    check(p + "a short row is filled up and a long one cut back",
      def.normalize({ secrets: { "chief-medical-officer": [1] } })
        .secrets["chief-medical-officer"].length === 4 &&
      def.normalize({ secrets: { "chief-medical-officer": [1, 2, 3, 4, 5, 6] } })
        .secrets["chief-medical-officer"].length === 4);
    check(p + "a fresh cell is empty, which is not the same as zero",
      empty.secrets["chief-medical-officer"].every((v) => v === null));
    /* The cell that was never filled in has to stay distinguishable from a
       recorded zero: scenario #2 puts back as many counters as stand here, and
       zero of them is a legal answer. */
    check(p + "a recorded zero survives as a zero",
      def.normalize({ secrets: { "chief-tactical-officer": [0, null, "", 3] } })
        .secrets["chief-tactical-officer"][0] === 0);
    check(p + "an empty string reads as nothing recorded",
      def.normalize({ secrets: { "chief-tactical-officer": [0, null, "", 3] } })
        .secrets["chief-tactical-officer"][2] === null);
    check(p + "a cell stays in the column it arrived in",
      eq(def.normalize({ secrets: { "chief-tactical-officer": [0, 1, 2, 3] } })
        .secrets["chief-tactical-officer"], [0, 1, 2, 3]));
    check(p + "an invented board member is dropped",
      def.normalize({ secrets: { "chief-catering-officer": [1, 1, 1, 1] } })
        .secrets["chief-catering-officer"] === undefined);
    check(p + "a list where the map belongs leaves every row empty",
      eq(def.normalize({ secrets: [[1, 2, 3, 4]] }).secrets, empty.secrets));

    /* The two scenario numbers, with the same "empty is not zero" rule. */
    check(p + "the two scenario numbers start empty",
      empty.minions === null && empty.captives === null);
    check(p + "and are clamped rather than refused",
      def.normalize({ minions: "500", captives: -3 }).minions === 99 &&
      def.normalize({ minions: "500", captives: -3 }).captives === 0);

    /* The four printed Adaptoid environments, by slug and in printed order —
       which is the sheet's reading order across its 2x2 grid, not the card
       numbering. */
    const AOS_ADAPTOIDS = ["flying-upgrade", "sarah-garza-upgrade",
      "psionic-upgrade", "strong-upgrade"];
    check(p + "the four printed environments are the four keys, in printed order",
      eq(Object.keys(empty.adaptoids), AOS_ADAPTOIDS),
      Object.keys(empty.adaptoids).join());
    check(p + "and every one of them starts unmarked",
      AOS_ADAPTOIDS.every((slug) => empty.adaptoids[slug] === false));
    check(p + "an invented environment is dropped",
      def.normalize({ adaptoids: { "made-up": true } }).adaptoids["made-up"] === undefined);
    check(p + "a tolerant truthy mark reads as marked, and \"yes\" does not",
      def.normalize({ adaptoids: { "flying-upgrade": 1 } }).adaptoids["flying-upgrade"] === true &&
      def.normalize({ adaptoids: { "flying-upgrade": "yes" } }).adaptoids["flying-upgrade"] === false);

    /* The surviving Thunderbolts: a list out of a pool, unknown names and
       repeats gone, arrival order kept. */
    check(p + "a fresh sheet lists no survivors", eq(empty.thunderbolts, []));
    check(p + "an unknown minion is dropped and a known one kept",
      eq(def.normalize({ thunderbolts: ["jolt", "not-a-minion", "batroc"] }).thunderbolts,
        ["jolt", "batroc"]));
    check(p + "a repeat is dropped, because nobody survives twice",
      eq(def.normalize({ thunderbolts: ["jolt", "jolt"] }).thunderbolts, ["jolt"]));
    check(p + "the arrival order survives",
      eq(def.normalize({ thunderbolts: ["batroc", "jolt"] }).thunderbolts,
        ["batroc", "jolt"]));
    check(p + "an empty row on its way to being filled is not a survivor",
      eq(def.normalize({ thunderbolts: ["", null, "jolt"] }).thunderbolts, ["jolt"]));
    /* The pool is a list of NAMES rather than of cards -- two different cards
       are printed "Atlas" and one entry covers both -- so a repeated name would
       be a silent duplicate in the dropdown rather than an error anywhere.
       Read off the source, because the pool never reaches the state. */
    const aosPool = read("campaigns/agents-of-shield.js");
    const aosMinions = aosPool.slice(aosPool.indexOf("var THUNDERBOLTS = ["))
      .split("];")[0].match(/slug: "([a-z0-9-]+)"/g).map((m) => m.slice(7, -1));
    const aosMinionNames = aosPool.slice(aosPool.indexOf("var THUNDERBOLTS = ["))
      .split("];")[0].match(/en: "([^"]+)"/g).map((m) => m.slice(5, -1));
    check(p + "every minion in the pool has its own slug",
      new Set(aosMinions).size === aosMinions.length, aosMinions.join());
    check(p + "and its own name, since the sheet records names",
      new Set(aosMinionNames).size === aosMinionNames.length, aosMinionNames.join());
    check(p + "and the pool the module offers is the pool normalize() accepts",
      aosMinions.every((slug) =>
        def.normalize({ thunderbolts: [slug] }).thunderbolts.length === 1),
      aosMinions.filter((slug) =>
        def.normalize({ thunderbolts: [slug] }).thunderbolts.length !== 1).join());

    /* The nine evidence cards — the field this sheet actually keeps. */
    const AOS_EVIDENCE = ["medical-records", "wiretap", "security-scanner",
      "money", "blackmail", "ideology", "security-clearance", "travel", "authority"];
    check(p + "the nine printed symbols are the nine keys, in printed order",
      eq(Object.keys(empty.evidence), AOS_EVIDENCE), Object.keys(empty.evidence).join());
    check(p + "and none of them starts gained",
      AOS_EVIDENCE.every((slug) => empty.evidence[slug] === false));
    check(p + "an invented card is dropped",
      def.normalize({ evidence: { "made-up": true } }).evidence["made-up"] === undefined);
    check(p + "a tolerant truthy card reads as gained, and \"yes\" does not",
      def.normalize({ evidence: { wiretap: 1 } }).evidence.wiretap === true &&
      def.normalize({ evidence: { wiretap: "yes" } }).evidence.wiretap === false);
    /* THE regression test for this sheet's one rule that is not a shape: the
       game cannot hand out all three cards of a group, because one of each is
       in the A.I.M. envelope — and normalize() takes it anyway rather than
       picking which tick to throw away. The screen shows the consequence by
       striking every row; nothing here resolves it. Same one-sided reading as
       MC45's contradictory mission row. */
    const aosAll = def.normalize({
      evidence: { "medical-records": true, wiretap: true, "security-scanner": true },
    });
    check(p + "all three cards of one group survive normalize",
      aosAll.evidence["medical-records"] === true && aosAll.evidence.wiretap === true &&
      aosAll.evidence["security-scanner"] === true, JSON.stringify(aosAll.evidence));
    check(p + "and the impossible group does not spread to the others",
      aosAll.evidence.money === false && aosAll.evidence.authority === false);

    /* The printed combination block, checked against the game rather than
       against itself: 27 rows, nine to a board member, and between them every
       combination of a means, a motive and an opportunity exactly once. A typo
       in that table would otherwise be silent — the sheet would simply strike
       the wrong row. Read off the module's own source, because the table is
       printed matter and never reaches the state. */
    const aosSrc = read("campaigns/agents-of-shield.js");
    const aosGroup = (name) => {
      const body = aosSrc.slice(aosSrc.indexOf('"' + name + '": ['));
      return body.slice(0, body.indexOf("\n    ],"))
        .match(/\["[^\]]+"\]/g).map((row) => JSON.parse(row));
    };
    const aosRows = AOS_BOARD.map(aosGroup);
    check(p + "nine printed rows under every board member",
      aosRows.every((rows) => rows.length === 9),
      aosRows.map((r) => r.length).join());
    const aosFlat = aosRows.flat();
    check(p + "every row names a card the sheet prints, in column order",
      aosFlat.every((row) => row.length === 3 &&
        AOS_EVIDENCE.indexOf(row[0]) < 3 &&
        AOS_EVIDENCE.indexOf(row[1]) >= 3 && AOS_EVIDENCE.indexOf(row[1]) < 6 &&
        AOS_EVIDENCE.indexOf(row[2]) >= 6));
    const aosKeys = new Set(aosFlat.map((row) => row.join("+")));
    check(p + "the 27 printed rows are 27 different combinations",
      aosKeys.size === 27, aosKeys.size);
    /* And they are ALL of them: three means times three motives times three
       opportunities. Together with the line above, the table is a bijection. */
    const aosWanted = [];
    for (const m of AOS_EVIDENCE.slice(0, 3)) {
      for (const t of AOS_EVIDENCE.slice(3, 6)) {
        for (const o of AOS_EVIDENCE.slice(6)) aosWanted.push(m + "+" + t + "+" + o);
      }
    }
    check(p + "and they cover every combination the game can make",
      aosWanted.every((key) => aosKeys.has(key)),
      aosWanted.filter((key) => !aosKeys.has(key)).join());

    const dirtyAos = {
      players: [
        { hero: "  Nick Fury  ", hp: "500" },
        { hero: "x".repeat(500), hp: "" },
        "not even an object",
        { hero: "Maria Hill", hp: 11 },
        { hero: "one too many", hp: 3 },
      ],
      expert: 1,
      secrets: {
        "chief-medical-officer": ["2", -5, null, "500"],
        "chief-surveillance-officer": [1],
        "chief-catering-officer": [9, 9, 9, 9],
      },
      minions: "7",
      captives: null,
      adaptoids: { "flying-upgrade": "true", "strong-upgrade": 0, "made-up": true },
      thunderbolts: ["moonstone", "moonstone", "does-not-exist", "jolt"],
      evidence: { wiretap: "true", travel: 1, money: "yes", "made-up": true },
      scenarios: [{ slug: "does-not-exist" }],
      flags: { invented: true },
      removed: ["stray"],
      somethingUnknown: { nested: [1, 2, 3] },
    };
    const a1 = def.normalize(dirtyAos);
    check(p + "MC50 fixture is idempotent", eq(a1, def.normalize(a1)), JSON.stringify(a1));
    check(p + "the fixture keeps four players and clamps them",
      a1.players.length === 4 && a1.players[0].hero === "Nick Fury" &&
      a1.players[0].hp === 99 && a1.players[1].hp === null,
      JSON.stringify(a1.players));
    check(p + "the fixture's counter table is three rows of four, clamped",
      eq(Object.keys(a1.secrets), AOS_BOARD) &&
      eq(a1.secrets["chief-medical-officer"], [2, 0, null, 99]) &&
      eq(a1.secrets["chief-surveillance-officer"], [1, null, null, null]),
      JSON.stringify(a1.secrets));
    check(p + "the fixture's environments keep the four printed keys only",
      eq(Object.keys(a1.adaptoids), AOS_ADAPTOIDS) &&
      a1.adaptoids["flying-upgrade"] === true && a1.adaptoids["strong-upgrade"] === false,
      JSON.stringify(a1.adaptoids));
    check(p + "the fixture's survivors lose the repeat and the unknown",
      eq(a1.thunderbolts, ["moonstone", "jolt"]), JSON.stringify(a1.thunderbolts));
    check(p + "the fixture's evidence keeps the nine printed keys only",
      eq(Object.keys(a1.evidence), AOS_EVIDENCE) &&
      a1.evidence.wiretap === true && a1.evidence.travel === true &&
      a1.evidence.money === false,
      JSON.stringify(a1.evidence));
  }

  if (def.id === "mojomania") {
    /* The generic fixture feeds MC60's `scenarios` and MC21's `flags`, neither
       of which is a thing on this sheet. None of it may land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);

    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Gamora", hp: 6 }] })
        .players[0].hp === 6);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);

    /* The two boon lines are per player and free text: the card comes out of
       the player's own deck, so there is no set to check it against — only the
       same trimming and capping every name field here gets. */
    const boons = def.normalize({
      players: [{ boon1: "  Enhanced Reflexes  ", boon2: "x".repeat(200) }],
    }).players[0];
    check(p + "a boon line is trimmed free text",
      boons.boon1 === "Enhanced Reflexes", JSON.stringify(boons.boon1));
    check(p + "and capped like every other name field",
      boons.boon2.length === 60, boons.boon2.length);
    check(p + "both boon lines exist on a fresh player",
      empty.players[0].boon1 === "" && empty.players[0].boon2 === "");

    /* Longshot is asked about after scenarios 1 and 2 only: scenario 3 has no
       scenario after it to read the answer, so the sheet prints no third box
       and neither do we. */
    check(p + "Longshot is two boxes, one per scenario that is asked",
      eq(Object.keys(once.longshot), ["s1", "s2"]),
      JSON.stringify(Object.keys(once.longshot)));
    check(p + "a Longshot box is a real boolean",
      def.normalize({ longshot: { s1: 1, s2: "no" } }).longshot.s1 === true &&
      def.normalize({ longshot: { s1: 1, s2: "no" } }).longshot.s2 === false);
    check(p + "an unknown Longshot key falls away",
      def.normalize({ longshot: { s3: true } }).longshot.s3 === undefined);

    /* The six modular sets, keyed by their marvelsdb set codes. Both printed
       editions name them, so there is no card table here at all. */
    check(p + "the six modular sets are all there, by set code",
      eq(Object.keys(once.sets).sort(),
        ["crime", "fantasy", "horror", "sci-fi", "sitcom", "western"]),
      JSON.stringify(Object.keys(once.sets)));
    check(p + "a set box survives as a real boolean",
      def.normalize({ sets: { crime: "true", horror: 0 } }).sets.crime === true &&
      def.normalize({ sets: { crime: "true", horror: 0 } }).sets.horror === false);
    check(p + "an unknown set falls away",
      def.normalize({ sets: { "reality-tv": true } }).sets["reality-tv"] === undefined);
  }

  if (def.id === "shadowland") {
    /* The generic fixture feeds MC60's `scenarios` and MC21's `flags`, neither
       of which is a thing on this sheet -- and neither is MC39's `longshot`,
       although the player blocks are the same template. None of it may land. */
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "no longshot key on this sheet",
      def.normalize({ longshot: { s1: true } }).longshot === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);

    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Elektra", hp: 6 }] })
        .players[0].hp === 6);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);

    const boons = def.normalize({
      players: [{ boon1: "  Enhanced Reflexes  ", boon2: "x".repeat(200) }],
    }).players[0];
    check(p + "a boon line is trimmed free text",
      boons.boon1 === "Enhanced Reflexes", JSON.stringify(boons.boon1));
    check(p + "and capped like every other name field",
      boons.boon2.length === 60, boons.boon2.length);

    /* The Overpowering grid lives on the player, one box per scenario that is
       asked -- scenario 3 has nothing after it to read the answer. That it sits
       ON the player is the point: removing a player must take the row along. */
    check(p + "every player carries the grid row, scenarios 1 and 2 only",
      once.players.every(function (pl) { return eq(Object.keys(pl.overpowering), ["s1", "s2"]); }),
      JSON.stringify(once.players.map(function (pl) { return pl.overpowering; })));
    check(p + "a fresh player's row is empty",
      empty.players[0].overpowering.s1 === false && empty.players[0].overpowering.s2 === false);
    const over = def.normalize({ players: [{ overpowering: { s1: 1, s2: "no", s3: true } }] })
      .players[0].overpowering;
    check(p + "a grid box is a real boolean", over.s1 === true && over.s2 === false);
    check(p + "an unknown scenario in the grid falls away", over.s3 === undefined);
    check(p + "a grid that is not an object reads as empty",
      eq(def.normalize({ players: [{ overpowering: "yes" }] }).players[0].overpowering,
        { s1: false, s2: false }));
    check(p + "no grid at the top level of the sheet", once.overpowering === undefined);

    /* The six protégés, both editions name them, in English. */
    check(p + "the six Dark Protégés are all there, in printed reading order",
      eq(Object.keys(once.proteges),
        ["archpriestess", "daredevil", "lady-bullseye", "elektra", "white-tiger", "gorgon"]),
      JSON.stringify(Object.keys(once.proteges)));
    check(p + "a protégé box survives as a real boolean",
      def.normalize({ proteges: { daredevil: "true", gorgon: 0 } }).proteges.daredevil === true &&
      def.normalize({ proteges: { daredevil: "true", gorgon: 0 } }).proteges.gorgon === false);
    check(p + "an unknown protégé falls away",
      def.normalize({ proteges: { krahllak: true } }).proteges.krahllak === undefined);
    /* The Daredevil/Elektra rule is a hint drawn on screen, never stored: a
       Daredevil identity on its own must not tick anything. */
    check(p + "an identity alone checks off no protégé",
      def.normalize({ players: [{ hero: "Daredevil" }, { hero: "Elektra" }] })
        .proteges.daredevil === false);
  }

  if (def.id === "core-set-campaign") {
    /* The leanest sheet in the app: four player blocks and nothing else. So the
       assertion is about the SHAPE being that small, not just about the usual
       foreign fields falling away -- if a section ever appears here, the paper
       did not grow it. */
    check(p + "the whole sheet is a level and its players",
      eq(Object.keys(empty).sort(), ["expert", "players"]),
      JSON.stringify(Object.keys(empty)));
    check(p + "no scenarios key on this sheet", once.scenarios === undefined);
    check(p + "no flags key on this sheet", once.flags === undefined);
    check(p + "a notes field is not part of this sheet",
      def.normalize({ notes: "anything" }).notes === undefined);
    /* MC39 is this sheet's structural twin, and an export of one could easily
       be pointed at the other. Its two extra sections must not come along. */
    check(p + "MC39's Longshot boxes do not come along",
      def.normalize({ longshot: { s1: true } }).longshot === undefined);
    check(p + "nor its modular sets",
      def.normalize({ sets: { crime: true } }).sets === undefined);

    check(p + "the level defaults to standard", empty.expert === false);
    check(p + "a tolerant truthy level reads as expert",
      def.normalize({ expert: "true" }).expert === true);
    check(p + "a standard sheet keeps its hidden hit points",
      def.normalize({ expert: false, players: [{ hero: "Spider-Man", hp: 6 }] })
        .players[0].hp === 6);

    check(p + "player list capped at 4", once.players.length === 4, once.players.length);
    check(p + "an empty player list still yields one player",
      def.normalize({ players: [] }).players.length === 1);

    /* The two boon lines are per player and free text: the card comes out of
       the player's own deck, so there is no set to check it against — only the
       same trimming and capping every name field here gets. */
    const csBoons = def.normalize({
      players: [{ boon1: "  Enhanced Reflexes  ", boon2: "x".repeat(200) }],
    }).players[0];
    check(p + "a boon line is trimmed free text",
      csBoons.boon1 === "Enhanced Reflexes", JSON.stringify(csBoons.boon1));
    check(p + "and capped like every other name field",
      csBoons.boon2.length === 60, csBoons.boon2.length);
    check(p + "both boon lines exist on a fresh player",
      empty.players[0].boon1 === "" && empty.players[0].boon2 === "");
  }
}

// ------------------------------------------------------------------- roster
section("Hero roster");
const heroes = win.HEROES || [];
check("roster is not empty", heroes.length > 0, heroes.length);
const slugs = heroes.map((h) => h.slug);
check("slugs are unique", new Set(slugs).size === slugs.length);
check("slugs are kebab-case",
  slugs.every((s) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)),
  slugs.filter((s) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)).join(","));
check("every hero has an English name", heroes.every((h) => !!h.en));
check("health is a number or null",
  heroes.every((h) => h.health === null || Number.isInteger(h.health)),
  heroes.filter((h) => !(h.health === null || Number.isInteger(h.health))).map((h) => h.en).join(","));

// ------------------------------------------------------------------- version
/* version.js holds the one number, and the comparison core.js uses to decide
   which news to show. The comparison is tested here on the cases where a
   string comparison would get it wrong. */
section("Version");
const VERSION = win.VERSION;
check("version.js names the app's version as MAJOR.MINOR.PATCH",
  !!VERSION && !!VERSION.parse(VERSION.app), VERSION && VERSION.app);
if (VERSION) {
  check("compare() reads numbers, not strings: 1.10.0 is above 1.9.0",
    VERSION.compare("1.10.0", "1.9.0") > 0 && VERSION.compare("1.9.0", "1.10.0") < 0);
  check("compare() ranks major before minor before patch",
    VERSION.compare("2.0.0", "1.99.99") > 0 && VERSION.compare("1.2.0", "1.1.9") > 0);
  check("compare() calls a version equal to itself", VERSION.compare("1.2.3", "1.2.3") === 0);
  const notVersions = ["1.0", "v1.0.0", "1.0.0-beta", "01.0.0", "2026-12-13", "", null];
  check("parse() takes nothing that is not exactly a version",
    notVersions.every((v) => VERSION.parse(v) === null),
    notVersions.filter((v) => VERSION.parse(v) !== null).join(", "));

  /* Nobody has to remember to raise the number: when the files the app is
     made of differ from origin/main, it has to be above origin/main's. Run
     before a merge reaches main, that is exactly the moment it is forgotten.
     Without git or without an origin/main — a download, CI on a branch that
     fetched nothing else — there is nothing to compare with, and it says so.
     VERSION_BASE names another ref to compare with, which is also how this
     check itself gets tried out. */
  const SHIPPED = ["index.html", "styles.css", "manifest.webmanifest", ":(glob)*.js",
    "campaigns", "fonts", "icons", "de", "en"];
  const git = (args) => {
    try {
      return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    } catch (e) {
      return null;
    }
  };
  const base = process.env.VERSION_BASE || "origin/main";
  if (git(["rev-parse", "--verify", "--quiet", base]) === null) {
    console.log("  skip  the version went up against " + base + "  -> nothing to compare with");
  } else {
    const changed = git(["diff", "--name-only", base, "--"].concat(SHIPPED));
    const before = git(["show", base + ":version.js"]);
    const m = before && /var APP = "([^"]*)"/.exec(before);
    const was = m ? m[1] : null;
    check("the version went up against " + base + ", if the app changed",
      !changed || !changed.trim() || !was || VERSION.compare(VERSION.app, was) > 0,
      "still " + VERSION.app + " (" + base + ": " + was + "), changed: " +
        (changed || "").trim().split("\n").join(", "));
  }
}

// ---------------------------------------------------------------------- news
/* The what's-new entries. core.js shows the ones whose version is above the
   stored one, so the order of the array and the order of the versions have to
   be the same thing — strictly descending — or an entry is skipped or shown
   twice. An entry cannot announce a version that is not out yet. And a point
   said in one language only would be a hole in the other, in the language
   nobody is testing in. */
section("News");
const NEWS = win.NEWS;
check("news.js defines an array", Array.isArray(NEWS));
/* The menu's "What's new" opens whatever is there; an empty list would be an
   empty dialog. Old entries may go, the newest one stays. */
check("news.js keeps at least one entry", Array.isArray(NEWS) && NEWS.length > 0);
if (Array.isArray(NEWS) && VERSION) {
  const badVersions = NEWS.filter((e) => !VERSION.parse(e && e.version)).map((e) => e && e.version);
  check("every entry carries a MAJOR.MINOR.PATCH version", badVersions.length === 0, badVersions.join(", "));
  const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
  const badDates = NEWS.filter((e) => {
    const m = DATE.exec(e && e.date);
    if (!m) return true;
    const date = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    return date.getUTCMonth() !== +m[2] - 1 || date.getUTCDate() !== +m[3];
  }).map((e) => e && e.date);
  check("every entry carries a real date, YYYY-MM-DD", badDates.length === 0, badDates.join(", "));
  if (!badVersions.length && !badDates.length) {
    const outOfOrder = NEWS.filter((e, i) => i > 0 &&
      !(VERSION.compare(NEWS[i - 1].version, e.version) > 0 && NEWS[i - 1].date >= e.date))
      .map((e) => e.version);
    check("newest first, by version and by date, no version twice",
      outOfOrder.length === 0, outOfOrder.join(", "));
    check("no entry announces a version that is not out yet",
      !NEWS.length || VERSION.compare(NEWS[0].version, VERSION.app) <= 0,
      NEWS.length && NEWS[0].version + " > " + VERSION.app);
  }
  const texts = (list) => Array.isArray(list) && list.length > 0 &&
    list.every((x) => typeof x === "string" && x.trim().length > 0);
  const lopsided = NEWS.filter((e) => !texts(e.de) || !texts(e.en) || e.de.length !== e.en.length)
    .map((e) => e.version);
  check("every entry says as many things in de as in en, none of them empty",
    lopsided.length === 0, lopsided.join(", "));
  const stray = NEWS.filter((e) => Object.keys(e).some((k) => !["version", "date", "de", "en"].includes(k)))
    .map((e) => e.version);
  check("an entry is version, date, de and en, nothing else", stray.length === 0, stray.join(", "));
}

// ----------------------------------------------------------------- marvelcdb
/* What counts as a deck reference, and what does not. The second half matters
   more than the first: whatever survives here is put into an href, so a path
   that merely looks like MarvelCDB's on somebody else's host has to come back
   null. The lookup itself is not exercised — it talks to the network, and CI
   has none. */
section("MarvelCDB deck references");
const MCDB = win.MCDB;
const refs = [
  ["1213577", "1213577", "a bare id"],
  ["  1213577  ", "1213577", "an id with whitespace"],
  ["0001213577", "1213577", "leading zeros dropped"],
  ["https://marvelcdb.com/deck/view/1213577?deck_name=Bonkers%20is%20my%20Name...Name",
    "1213577", "the link the site hands out"],
  ["https://marvelcdb.com/deck/view/1213577", "1213577", "a bare deck link"],
  ["marvelcdb.com/deck/view/1213577", "1213577", "without a scheme"],
  ["http://www.marvelcdb.com/deck/view/1213577", "1213577", "http and www"],
  ["https://marvelcdb.com/decklist/view/1/black-panther", "1", "a published decklist"],
  ["https://marvelcdb.com/deck/edit/1213577", "1213577", "an edit link"],
  ["Spider-Man", null, "a hero name"],
  ["", null, "nothing"],
  [null, null, "null"],
  ["0", null, "there is no deck 0"],
  ["12345678901234", null, "far too many digits"],
  ["https://evil.example/deck/view/1213577", null, "a foreign host"],
  ["https://marvelcdb.com.evil.example/deck/view/1", null, "a host that only starts right"],
  ["https://marvelcdb.com/user/profile/1213577", null, "a marvelcdb link that is not a deck"],
];
for (const [input, want, what] of refs) {
  const got = MCDB.parseRef(input);
  check("parseRef: " + what, got === want, JSON.stringify(got) + " for " + JSON.stringify(input));
}
check("deckUrl builds the site's own address",
  MCDB.deckUrl("1213577") === "https://marvelcdb.com/deck/view/1213577",
  MCDB.deckUrl("1213577"));
check("shortUrl drops the scheme for the printout",
  MCDB.shortUrl("1213577") === "marvelcdb.com/deck/view/1213577",
  MCDB.shortUrl("1213577"));
/* Round trip: whatever the link builders produce has to be recognised again,
   or a copied link out of the sheet would stop working. */
check("the link it builds is a link it accepts",
  MCDB.parseRef(MCDB.deckUrl("1213577")) === "1213577" &&
  MCDB.parseRef(MCDB.shortUrl("1213577")) === "1213577");
check("coerceDeck reduces anything else to nothing",
  win.W.coerceDeck("https://evil.example/deck/view/1") === "" &&
  win.W.coerceDeck(undefined) === "" &&
  win.W.coerceDeck(" 1213577 ") === "1213577");

// ------------------------------------------------------------------- packaging
section("Packaging");
const html = read("index.html");
/* GitHub Pages serves this from a subpath, and the page must also work from
   file://, so an absolute asset path would break both. */
const absolute = [...html.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
check("no absolute asset paths in index.html", absolute.length === 0, absolute.join(","));
check("every script referenced by index.html exists",
  [...html.matchAll(/<script src="([^"]+)"/g)]
    .every((m) => fs.existsSync(path.join(root, m[1]))));

/* The other direction, and the one that was missing: lint discovers the
   campaigns by reading the directory, the browser only ever runs what
   index.html names. Without this a new campaign passes every check above and
   still never loads on the page. */
for (const def of campaigns) {
  check("index.html loads campaigns/" + def.id + ".js",
    html.includes('<script src="campaigns/' + def.id + '.js"'));
}
check("stylesheet exists", fs.existsSync(path.join(root, "styles.css")));
/* Same trap as the campaigns above: lint loads marvelcdb.js by name, the
   browser only runs what index.html asks for. Without it the identity fields
   would quietly stop recognising deck links and nothing would say so. */
check("index.html loads marvelcdb.js",
  html.includes('<script src="marvelcdb.js"'));

/* The only check in this file that looks inside a palette, and it exists because
   the wordmark tokens are the one place where a missing declaration is INVISIBLE
   rather than wrong: --logo-fill, --logo-plate and --logo-shadow are not
   inherited from the
   base by accident but by design, so a campaign that forgets them silently
   paints MC60's crimson-on-white over its own sheet and nothing else complains.
   The theme-key check above catches a typo in the selector; this catches an
   empty block behind a correct one.

   Deliberately narrow. It does not police the four-block rule or token
   completeness for the sheet palette — those are still eyes-only, and README
   says so. It asks one question: does this campaign name its own wordmark? */
const css = read("styles.css");
for (const def of campaigns) {
  const theme = def.theme || def.id;
  /* MC60 has no [data-campaign] block of its own — it IS the base palette, so
     its wordmark lives in the base :root. Slicing to the next campaign block
     keeps the base from answering for everyone else. */
  const marker = ':root[data-campaign="' + theme + '"] {';
  const at = css.indexOf(marker);
  const block = at === -1
    ? css.slice(0, css.indexOf(':root[data-campaign='))
    : css.slice(at, css.indexOf("\n}", at));
  const p = def.id + ": wordmark ";
  if (at === -1) {
    /* Only the base palette may go without a block, and only one campaign can
       be the base. */
    check(p + "campaign without a [data-campaign] block is the base one",
      theme === "fne", theme);
  }
  check(p + "declares --logo-fill", /--logo-fill:\s*#[0-9a-f]{6}/i.test(block));
  check(p + "declares --logo-plate", /--logo-plate:\s*#[0-9a-f]{6}/i.test(block));
  check(p + "declares --logo-shadow", /--logo-shadow:\s*#[0-9a-f]{6}/i.test(block));
  /* A shadow equal to the plate is the failure this pair had once already: the
     extrusion folded into the ground, and MC16 lost the purple that is the whole
     point of its logo. Same hex means nothing is drawn, and nothing looks
     broken. */
  const fill = /--logo-fill:\s*(#[0-9a-f]{6})/i.exec(block);
  const plate = /--logo-plate:\s*(#[0-9a-f]{6})/i.exec(block);
  const shadow = /--logo-shadow:\s*(#[0-9a-f]{6})/i.exec(block);
  if (plate && shadow) {
    check(p + "extrusion is not the plate it sits on",
      plate[1].toLowerCase() !== shadow[1].toLowerCase(), plate[1]);
  }
  if (fill && shadow) {
    check(p + "extrusion is not the letters it comes off",
      fill[1].toLowerCase() !== shadow[1].toLowerCase(), fill[1]);
  }
}

/* The second palette check, and it is here for the same reason as the first: the
   failure is INVISIBLE to anyone whose desktop is set the other way.

   A token declared inside @media (prefers-color-scheme: dark) but not re-stated
   in the explicit [data-theme="light"] block keeps its DARK value for a user on
   a dark desktop who switches the app to light. The light block is the more
   specific selector, but only for the properties it actually names; everything
   it leaves out still resolves through the media query. So a delta-only light
   block does not merely drift — it paints dark values in light mode.

   That is not hypothetical. --check-on shipped this way in MC21, MC27 and MC39:
   forced to light on a dark desktop, the tick was drawn in its light colour on
   the DARK ground, and MC21 came out at 1.20 — an invisible tick that looks like
   an empty box. Nothing caught it, because a light desktop never sees it and the
   suite reads no palettes.

   Only the campaign blocks are walked. The base pair (:root and
   :root[data-theme="light"]) is checked the same way, because it has the same
   shape and the same failure mode. color-scheme is excluded: it is a real
   property rather than a token and the light block sets it explicitly. */
function tokensOf(text) {
  const out = new Map();
  for (const m of text.matchAll(/--([a-z0-9-]+):\s*([^;]+);/g)) out.set(m[1], m[2].trim());
  return out;
}
/* The block a selector opens, brace-counted rather than matched to the first
   "\n}" — a media query wraps another block inside it. */
function blockAfter(text, selector, from) {
  const i = text.indexOf(selector, from || 0);
  if (i === -1) return null;
  const open = text.indexOf("{", i);
  let depth = 1, k = open + 1;
  while (depth > 0 && k < text.length) {
    if (text[k] === "{") depth++;
    else if (text[k] === "}") depth--;
    k++;
  }
  return text.slice(open + 1, k - 1);
}
const darkPairs = [[":root {", ':root[data-theme="light"] {', "mc60(base)"]];
for (const def of campaigns) {
  const theme = def.theme || def.id;
  if (css.indexOf(':root[data-campaign="' + theme + '"] {') === -1) continue;
  darkPairs.push([
    ':root[data-campaign="' + theme + '"] {',
    ':root[data-campaign="' + theme + '"][data-theme="light"] {',
    def.id,
  ]);
}
for (const [darkSel, lightSel, label] of darkPairs) {
  /* The dark declarations are the ones INSIDE the media query, so the search
     starts there rather than at the first match of the same selector. When
     there is no media query at all, indexOf returns -1 — which must NOT be
     handed on as a starting offset: indexOf(sel, -1) searches from 0 and would
     find the LIGHT block, reporting its tokens as the dark ones. That is a
     check failing for the wrong reason, which is worse than one that passes,
     because it sends the next reader after the wrong thing. */
  const mqAt = css.indexOf("@media (prefers-color-scheme: dark)",
    css.indexOf(darkSel));
  const darkBody = mqAt === -1 ? null : blockAfter(css, darkSel, mqAt);
  const lightBody = blockAfter(css, lightSel);
  /* Both blocks have to EXIST, or the comparison below is between two empty
     sets and passes by saying nothing — the silent-green failure this file
     warns about elsewhere. A campaign missing either block is a four-block
     violation in its own right, so it fails here rather than skipping. */
  check(label + ": has both a dark-media and a light block",
    darkBody !== null && lightBody !== null,
    "dark=" + (darkBody !== null) + " light=" + (lightBody !== null));
  const dark = tokensOf(darkBody || "");
  const light = tokensOf(lightBody || "");
  check(label + ": the dark block actually declares tokens", dark.size > 0, dark.size);
  const gap = [...dark.keys()].filter((k) => k !== "color-scheme" && !light.has(k));
  check(label + ": every dark-mode token is re-stated in the light block",
    gap.length === 0, gap.map((k) => "--" + k).join(", "));
}

/* applyLanguage() (core.js) translates by writing node.textContent, so a
   data-i18n on an element that CONTAINS other elements deletes them. That is
   how the new-log dialog lost its title input — silently, because the dialog
   only becomes reachable once a second campaign is registered. The caption
   belongs in a <span> of its own.

   Walked by hand rather than matched with a regexp: the pattern needs a
   backreference to the tag name, and that is easy to get subtly wrong here. */
const MARKER = 'data-i18n="';
const i18nWithChildren = [];
for (let i = html.indexOf(MARKER); i !== -1; i = html.indexOf(MARKER, i + 1)) {
  const keyStart = i + MARKER.length;
  const key = html.slice(keyStart, html.indexOf('"', keyStart));
  let j = html.lastIndexOf("<", i) + 1;
  let name = "";
  /* Everything up to the first whitespace, ">" or "/" is the tag name. */
  while (j < html.length && html[j] > " " && html[j] !== ">" && html[j] !== "/") {
    name += html[j];
    j++;
  }
  const openEnd = html.indexOf(">", i);
  const closeAt = html.indexOf("</" + name, openEnd);
  if (openEnd === -1 || closeAt === -1) continue;         // void element, nothing to lose
  if (html.slice(openEnd + 1, closeAt).indexOf("<") !== -1) {
    i18nWithChildren.push(name + "[" + key + "]");
  }
}
/* The selftest quarantines a log from a campaign that does not exist, and it
   has now been broken twice by a real campaign shipping under the id the
   fixture had borrowed — each time turning several assertions into assertions
   about nothing, silently. So the sentinel is checked here: if a campaign ever
   claims it, this fails loudly instead. */
{
  const selftest = read("test/selftest.html");
  const sentinel = "no-such-campaign";
  check("the selftest's unknown-campaign sentinel is still used",
    selftest.includes('campaignId: "' + sentinel + '"'));
  check("and no registered campaign has claimed it",
    !campaigns.some((def) => def.id === sentinel),
    campaigns.map((d) => d.id).join());
}

check("no data-i18n on an element with child elements",
  i18nWithChildren.length === 0, i18nWithChildren.join(", "));

/* /de/ and /en/ are pretty entry points: a real directory per language, because
   GitHub Pages cannot rewrite paths. Each one only forwards to index.html with
   ?lang=<code> — a stub that ever grew a <script src> or a stylesheet would be
   a second copy of the app shell, and the two would drift apart. */
for (const code of ["de", "en"]) {
  const rel = code + "/index.html";
  const p = "language entry point /" + code + "/: ";
  if (!fs.existsSync(path.join(root, rel))) {
    check(p + "exists", false, rel);
    continue;
  }
  const stub = read(rel);
  check(p + "exists", true);
  check(p + "forwards to the app with ?lang=" + code,
    stub.includes("../index.html?lang=" + code));
  check(p + "carries no copy of the app", !/<script src=|<link rel="stylesheet"/.test(stub));
  const abs = [...stub.matchAll(/(?:src|href)="(\/[^"]*)"/g)].map((m) => m[1]);
  check(p + "no absolute paths", abs.length === 0, abs.join(","));
}
check(".nojekyll present", fs.existsSync(path.join(root, ".nojekyll")));
check("every font referenced by styles.css exists",
  [...read("styles.css").matchAll(/url\("(fonts\/[^"]+)"\)/g)]
    .every((m) => fs.existsSync(path.join(root, m[1]))));
check("font licence shipped alongside the fonts",
  fs.existsSync(path.join(root, "fonts/OFL.txt")));

// ------------------------------------------------------------ installable app
section("Installable app");
/* Everything here is invisible on a desktop and in the suite: the manifest is
   only read when a browser decides whether to offer installation, the icons
   only when it draws a launcher, and the worker's shell list only matters on
   the day somebody opens the app without a network. A mistake in any of them
   ships green and is found on a phone at a game table. Hence lint. */
{
  const manifestRel = (/<link rel="manifest" href="([^"]+)"/.exec(html) || [])[1];
  check("index.html links a manifest", !!manifestRel);
  let manifest = null;
  if (manifestRel) {
    try { manifest = JSON.parse(read(manifestRel)); } catch (e) { manifest = null; }
  }
  check("the manifest is valid JSON", !!manifest);
  manifest = manifest || {};
  /* Relative, like every other path in this project: GitHub Pages serves the
     app from a subpath, and "/" would install the account's root instead. */
  check("the manifest starts the app where it lives",
    manifest.start_url === "./" && manifest.scope === "./" && manifest.id === "./",
    JSON.stringify([manifest.start_url, manifest.scope, manifest.id]));
  check("the manifest asks for a window of its own", manifest.display === "standalone",
    manifest.display);
  check("the manifest names the app, short and long",
    !!manifest.name && !!manifest.short_name &&
    manifest.short_name.length <= 12, manifest.short_name);
  check("the manifest sets both colours",
    /^#[0-9a-f]{6}$/i.test(manifest.theme_color || "") &&
    /^#[0-9a-f]{6}$/i.test(manifest.background_color || ""));

  /* The PNG header carries the real size at bytes 16..23. A manifest that
     claims 512x512 for a 192 file is not rejected by anybody; the browser just
     scales it up and the launcher icon comes out blurred. */
  function pngSize(rel) {
    const buf = fs.readFileSync(path.join(root, rel));
    if (buf.length < 24 || buf.toString("latin1", 1, 4) !== "PNG") return null;
    return buf.readUInt32BE(16) + "x" + buf.readUInt32BE(20);
  }
  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  const missingIcons = icons.filter((i) => !fs.existsSync(path.join(root, i.src)));
  check("every manifest icon exists", icons.length > 0 && missingIcons.length === 0,
    missingIcons.map((i) => i.src).join(","));
  const wrongSize = icons.filter((i) => i.type === "image/png" &&
    fs.existsSync(path.join(root, i.src)) && pngSize(i.src) !== i.sizes);
  check("every PNG icon is the size the manifest says",
    wrongSize.length === 0,
    wrongSize.map((i) => i.src + " is " + pngSize(i.src) + ", says " + i.sizes).join(", "));
  /* Chromium will not offer installation without both of these. */
  const pngAny = icons.filter((i) => i.type === "image/png" &&
    (i.purpose || "any").split(/\s+/).includes("any")).map((i) => i.sizes);
  check("a 192 and a 512 icon for any purpose",
    pngAny.includes("192x192") && pngAny.includes("512x512"), pngAny.join(","));
  /* Without one, Android shrinks the "any" icon onto a white disc. */
  check("a maskable icon for Android's launcher shapes",
    icons.some((i) => (i.purpose || "").split(/\s+/).includes("maskable")));

  for (const [label, re] of [
    ["the favicon", /<link rel="icon" href="([^"]+)"/],
    ["the apple-touch-icon", /<link rel="apple-touch-icon" href="([^"]+)"/],
  ]) {
    const rel = (re.exec(html) || [])[1];
    check("index.html links " + label + " and it exists",
      !!rel && fs.existsSync(path.join(root, rel)), rel);
  }
  check("index.html carries a theme-color for the status bar",
    /<meta name="theme-color" content="#[0-9a-f]{6}"/i.test(html));

  /* pwa.js registers the worker; core.js has to have run first for the
     footer it fills to be in its final state, and for the help button it
     clicks to have its listener. */
  const coreAt = html.indexOf('<script src="core.js"');
  const pwaAt = html.indexOf('<script src="pwa.js"');
  check("index.html loads pwa.js after core.js", coreAt !== -1 && pwaAt > coreAt);

  /* The worker's shell list is derived from index.html and styles.css at
     install time. Run that very derivation here, against the real files: a
     change to how index.html names its scripts must not quietly leave one of
     them out of the offline copy. */
  const swSelf = { addEventListener() {}, location: { href: "http://lint.invalid/" } };
  let shell = null;
  try {
    new Function("self", read("sw.js"))(swSelf);
    shell = swSelf.shellAssets(html, css);
  } catch (e) {
    shell = null;
  }
  check("sw.js loads and exposes shellAssets()", Array.isArray(shell));
  shell = shell || [];
  const wanted = ["index.html", "styles.css", manifestRel]
    .concat([...html.matchAll(/<script src="([^"]+)"/g)].map((m) => m[1]))
    .concat([...css.matchAll(/url\("(fonts\/[^"]+)"\)/g)].map((m) => m[1]));
  const notCached = wanted.filter((rel) => rel && !shell.includes(rel));
  check("the offline shell holds every script, the stylesheet, the manifest and the fonts",
    notCached.length === 0, notCached.join(", "));
  const ghosts = shell.filter((rel) => !fs.existsSync(path.join(root, rel)));
  check("and every file in it exists", ghosts.length === 0, ghosts.join(", "));
  check("and nothing in it belongs to another host",
    !shell.some((rel) => /^[a-z][a-z0-9+.-]*:|^\/\//i.test(rel)), shell.join(","));

  /* .chip-link sets display: inline-flex, which beats the UA's [hidden] rule.
     The install chip starts hidden and must stay that way until a browser
     offers installation; without the counter-rule it stands in every footer as
     a button that does nothing. */
  check("a hidden chip stays hidden (.chip-link[hidden])",
    /\.chip-link\[hidden\]\s*\{\s*display:\s*none;?\s*\}/.test(css));

  /* The same trap with a dialog: the UA hides a closed one with
     dialog:not([open]), and an author display beats it. The news dialog is a
     flex column, so its display has to be tied to [open], never to the class
     alone, or the closed dialog stands on every page. A selector counts when
     its subject is a <dialog>: the element itself, or a class one carries in
     index.html or gets from W.confirmDialog(). display: none is always fine. */
  const dialogClasses = new Set([
    ...[...read("index.html").matchAll(/<dialog\b[^>]*\bclass="([^"]*)"/g)].map((m) => m[1]),
    ...[...read("widgets.js").matchAll(/el\("dialog",\s*"([^"]*)"/g)].map((m) => m[1]),
  ].join(" ").split(/\s+/).filter(Boolean));
  const isDialog = (compound) => /^dialog(?![\w-])/.test(compound) ||
    [...compound.matchAll(/\.([\w-]+)/g)].some((m) => dialogClasses.has(m[1]));
  const bare = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const loose = [];
  for (const m of bare.matchAll(/([^{}]*)\{([^{}]*)\}/g)) {
    const display = /(?:^|;)\s*display\s*:([^;]*)/.exec(m[2]);
    const shown = !!display && !/^\s*none\b/.test(display[1]);
    if (!shown) continue;
    for (const one of m[1].split(",")) {
      const subject = one.trim().split(/[\s>+~]+/).pop();
      if (isDialog(subject) && !/\[open\]/.test(subject) && !/::backdrop/.test(subject)) {
        loose.push(one.trim());
      }
    }
  }
  check("dialog classes found in the markup", dialogClasses.has("news-dialog"),
    [...dialogClasses].join(","));
  check("a dialog given a display only gets it while [open]", loose.length === 0, loose.join(" | "));
}

console.log("\n" + (failures === 0
  ? "All checks passed."
  : failures + " check(s) failed."));
process.exit(failures === 0 ? 0 : 1);
