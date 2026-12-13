/* The installable-app layer: registers the service worker, offers installation
   in the footer and in the menu, and keeps the phone's status bar in the
   sheet's colours.

   Entirely optional, the way every layer on top of core.js has to be. Opened
   from file://, the page is not a secure context, no worker is registered and
   no browser offers installation — the app is exactly what it was before this
   file existed. Nothing in core.js knows about any of this: the status-bar
   colour follows the attributes core.js already sets on <html>, rather than a
   hook core.js would have to call.

   Loaded as a plain script (no ES module) so the app also works via file://. */
(function (global) {
  "use strict";

  var doc = global.document;
  var nav = global.navigator;

  // ---- Service worker ------------------------------------------------------
  /* Only from a secure context (https, or localhost while developing), and
     only from the top-level page. An embedded copy has no business installing
     a worker for the page around it — and the browser self-test drives the app
     inside an iframe, so this is also what keeps the suite free of a worker
     whose cache could stand between a case and the files it means to test.
     The one test that needs the real worker loads the app top-level on
     purpose (the `offline` case in test/run-browser.js). */
  function shouldRegister() {
    return !!global.isSecureContext && ("serviceWorker" in nav) && global.top === global;
  }
  function registerWorker() {
    if (!shouldRegister()) return;
    /* A failure is silent on purpose: without a worker the app still works
       online, which is all it did before. Nothing here is worth a message
       mid-game. */
    nav.serviceWorker.register("sw.js").catch(function () {});
  }
  /* After load, so installing the worker — which fetches the whole shell once
     more — never competes with the page's own first paint. */
  global.addEventListener("load", registerWorker);

  // ---- Install chip and menu entry -----------------------------------------
  /* Two ways in, with two rules. The footer chip is where somebody who does
     not know installing exists will see it, so it appears only when the
     browser itself offers installation and never promises what the browser
     would refuse. The menu entry is for somebody looking for it, so it is
     there wherever an install could happen at all — over http(s), outside an
     installed app — and where the browser makes no offer, it opens the help
     at the paragraph with the ways by hand. That covers the browsers that can
     install but never say so, which the chip has to leave alone. */
  var deferred = null;

  function chip() { return doc.getElementById("btn-install"); }
  function show(on) {
    var c = chip();
    if (c) c.hidden = !on;
  }
  function menuEntry() { return doc.getElementById("menu-install"); }
  function showMenuEntry(on) {
    var m = menuEntry();
    if (m) m.hidden = !on;
  }

  /* Already running as an installed app: there is nothing left to offer. */
  function standalone() {
    return (global.matchMedia && global.matchMedia("(display-mode: standalone)").matches) ||
      nav.standalone === true;
  }

  /* iOS Safari never fires beforeinstallprompt; installation there is a
     manual step in the share sheet. It is also the only browser that defines
     navigator.standalone at all, which makes this a feature test rather than a
     guess at the user agent. */
  function manualOnly() {
    return nav.standalone === false;
  }

  /* Chromium announces that it would install the app. preventDefault() keeps
     its own banner from competing with the chip, and the event is kept, because
     its prompt() is the only way to open the browser's install dialog. */
  global.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferred = event;
    show(true);
  });

  global.addEventListener("appinstalled", function () {
    deferred = null;
    show(false);
    showMenuEntry(false);
  });

  function install() {
    if (deferred) {
      /* A prompt can be shown once per event. Whatever the answer, this event
         is spent: the chip goes, and comes back only if the browser announces
         installation again. */
      var event = deferred;
      deferred = null;
      show(false);
      event.prompt();
      return;
    }
    /* No dialog to open — say where the browser keeps it instead. */
    var help = doc.getElementById("btn-help");
    if (help) help.click();
    var section = doc.getElementById("help-install");
    if (section && section.scrollIntoView) section.scrollIntoView();
  }

  // ---- Status bar ----------------------------------------------------------
  /* An installed app has no address bar, and the strip above the page takes
     the theme-color. The topbar starts on --panel-1, so that is what the
     strip is painted: whichever campaign and theme are showing, the strip and
     the bar meet without a seam. Read off the computed style rather than from
     a table here, so a new palette needs nothing in this file. */
  function paintStatusBar() {
    var meta = doc.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    var colour = global.getComputedStyle(doc.documentElement)
      .getPropertyValue("--panel-1").trim();
    if (colour) meta.setAttribute("content", colour);
  }

  /* core.js sets data-campaign and data-theme on <html>; a system switch to
     dark mode changes the palette without touching either. */
  new global.MutationObserver(paintStatusBar).observe(doc.documentElement, {
    attributes: true, attributeFilter: ["data-campaign", "data-theme"],
  });
  if (global.matchMedia) {
    var dark = global.matchMedia("(prefers-color-scheme: dark)");
    if (dark.addEventListener) dark.addEventListener("change", paintStatusBar);
  }

  doc.addEventListener("DOMContentLoaded", function () {
    var c = chip();
    if (c) {
      c.addEventListener("click", install);
      if (!standalone() && manualOnly()) show(true);
    }
    var item = doc.getElementById("btn-install-menu");
    if (item) item.addEventListener("click", install);
    showMenuEntry(!!global.isSecureContext && !standalone());
    paintStatusBar();
  });

  /* For the self-test, which drives the app inside a frame and has to see
     that the frame guard holds. Nothing in the app reads it. */
  global.PWA = { shouldRegister: shouldRegister, paintStatusBar: paintStatusBar };
}(window));
