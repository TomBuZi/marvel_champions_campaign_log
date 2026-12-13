/* Service worker: lets the installed app start without a network, and changes
   nothing while there is one.

   NETWORK FIRST, ALWAYS. Every request this worker answers goes to the server
   first; the cache is only read when the server cannot be reached. Online, the
   app therefore behaves exactly as it did before this file existed — a new
   campaign module is there on the next load, not on the one after. And there
   is no version number anywhere in here to bump at release time: a cache-first
   worker needs one, somebody forgets it once, and from then on half the app is
   the old release and half the new. Two devices on different versions are
   already the normal case for this project (see the share-link flag byte in
   CLAUDE.md); a worker that adds a third state per device would make that
   worse, not better.

   Every good answer from the server is copied into the cache on its way
   through, so "offline" means "the release last loaded on this device", all of
   it from the same load.

   WHAT IT TOUCHES. Only GET requests to this origin, inside this worker's
   scope, whose destination is a page, a script, a stylesheet, a font, an image
   or the manifest. A fetch() from the app's own code has no destination, so it
   is never answered from a cache — the MarvelCDB lookup is a different origin
   anyway, and anything a server answers per user must never come back stale
   from here. That is a rule about the kind of request, deliberately not a list
   of paths.

   WHAT IT STORES FIRST. On install it fills the cache with the shell, so the
   very first visit already works offline afterwards. The list is DERIVED from
   index.html and styles.css, never written down here: a list in this file
   would go stale on the day the next campaign module ships, and the failure —
   one campaign missing offline — looks like anything but a caching mistake.
   shellAssets() is exposed on `self` so test/lint.js can run it against the
   real files.

   Loaded only over http(s), from the top-level page — pwa.js decides that. */
"use strict";

/* One cache, no version in its name: see above for why there is nothing to
   version. A name change in some future release is handled by `activate`,
   which drops every cache this worker does not own. */
var CACHE = "mcclog-shell";

var DESTINATIONS = { document: true, script: true, style: true, font: true, image: true, manifest: true };

/* Everything the shell needs to start, relative to the worker's own location
   (which is the directory of index.html). Mirrors what index.html and
   styles.css ask the browser for: every <script src>, every <link> that is a
   stylesheet, the manifest or an icon, and every url("fonts/…"). Absolute
   URLs are left out — they belong to somebody else. */
function shellAssets(html, css) {
  var out = ["index.html"];
  function add(url) {
    if (!url || /^[a-z][a-z0-9+.-]*:|^\/\//i.test(url)) return;
    if (out.indexOf(url) === -1) out.push(url);
  }
  var m;
  var scripts = /<script\b[^>]*\bsrc="([^"]+)"/g;
  while ((m = scripts.exec(html))) add(m[1]);
  var links = /<link\b[^>]*>/g;
  while ((m = links.exec(html))) {
    if (!/\brel="(stylesheet|manifest|icon|apple-touch-icon)"/.test(m[0])) continue;
    var href = /\bhref="([^"]+)"/.exec(m[0]);
    if (href) add(href[1]);
  }
  var fonts = /url\("(fonts\/[^"]+)"\)/g;
  while ((m = fonts.exec(css || ""))) add(m[1]);
  return out;
}
self.shellAssets = shellAssets;

/* The cache key: the URL without its query and fragment, and a directory URL
   as the index.html it serves. "?lang=de", "?c=mc65" and a bare "…/" all start
   the same page, and offline they must all find it. */
function keyOf(url) {
  var u = new URL(url, self.location.href);
  u.search = "";
  u.hash = "";
  if (/\/$/.test(u.pathname)) u.pathname += "index.html";
  return u.href;
}

/* Only a plain, complete, same-origin answer is worth keeping. A redirected
   response in particular must not be stored: served later for a navigation, the
   browser refuses it. */
function keepable(res) {
  return !!res && res.ok && res.type === "basic" && !res.redirected;
}

self.addEventListener("install", function (event) {
  event.waitUntil(precache().then(function () { return self.skipWaiting(); }));
});

/* A file that answers with an error is skipped rather than failing the whole
   install — one stray 404 must not keep the worker out forever. A network
   failure does fail it, and the browser simply tries again on a later visit. */
function precache() {
  return caches.open(CACHE).then(function (cache) {
    function store(url) {
      return fetch(new Request(url, { cache: "reload" })).then(function (res) {
        if (!keepable(res)) return null;
        return cache.put(keyOf(url), res.clone()).then(function () { return res; });
      });
    }
    return Promise.all([store("index.html"), store("styles.css")]).then(function (pair) {
      if (!pair[0]) return null;
      return Promise.all([pair[0].text(), pair[1] ? pair[1].text() : ""]).then(function (texts) {
        var rest = shellAssets(texts[0], texts[1]).filter(function (url) {
          return url !== "index.html" && url !== "styles.css";
        });
        return Promise.all(rest.map(store));
      });
    });
  });
}

self.addEventListener("activate", function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (n) { return n !== CACHE; })
      .map(function (n) { return caches.delete(n); }));
  }));
  /* No clients.claim(): the page that registered this worker is already
     running and has everything it needs. The next navigation is served by the
     worker, which is all offline start-up asks for. */
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET" || !DESTINATIONS[req.destination]) return;
  if (req.url.indexOf(self.registration.scope) !== 0) return;
  event.respondWith(networkFirst(event, req));
});

function networkFirst(event, req) {
  var key = keyOf(req.url);
  return fetch(req).then(function (res) {
    if (keepable(res)) {
      var copy = res.clone();
      event.waitUntil(caches.open(CACHE).then(function (cache) { return cache.put(key, copy); }));
    }
    return res;
  }, function (err) {
    /* Only a failed fetch lands here — no network, no server. An answer the
       server did give, a 404 included, goes through unchanged above: the
       server is right about its own files whenever it can be asked. */
    return caches.match(key).then(function (hit) {
      if (hit) return hit;
      throw err;
    });
  });
}
