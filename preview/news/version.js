/* The app's version: the number a bug report needs. Shown in the footer, at
   the end of the help, beside each entry of the news, and written into every
   exported file.

   MAJOR.MINOR.PATCH, and what each step means for this app (CLAUDE.md says
   when to raise which):
     PATCH  a fix — something that was wrong is right, nothing new to learn;
     MINOR  something new — a campaign, a feature, a field;
     MAJOR  something an older copy cannot follow — a new log envelope
            (SCHEMA_VERSION in core.js), or the app moving to another address.

   A label for people, not a cache key: sw.js is network-first and never reads
   it, so a number nobody raised shows a stale label and does no other harm.
   It is caught all the same — test/lint.js fails when the files the app is
   made of differ from origin/main while this number has not gone up.

   parse() and compare() live here so that core.js (which news to show) and
   test/lint.js (whether news.js is in order) compare versions the same way.
   Strings would not do: "1.10.0" sorts before "1.9.0".

   Loaded as a plain script (no ES module) so the app also works via file://. */
(function (global) {
  "use strict";

  var APP = "1.0.0";

  /* [major, minor, patch], or null for anything that is not exactly that —
     no "v", no missing part, no leading zero. */
  function parse(v) {
    var m = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/.exec(typeof v === "string" ? v : "");
    return m ? [+m[1], +m[2], +m[3]] : null;
  }

  /* Negative, zero or positive, like a sort comparator. Both have to parse;
     a caller holding something read from storage checks with parse() first. */
  function compare(a, b) {
    var x = parse(a), y = parse(b);
    for (var i = 0; i < 3; i++) {
      if (x[i] !== y[i]) return x[i] - y[i];
    }
    return 0;
  }

  global.VERSION = { app: APP, parse: parse, compare: compare };
}(window));
