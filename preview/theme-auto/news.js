/* What's new: shown once, in a dialog, to everybody who has used the app
   before and not yet seen it (core.js, maybeShowNews).

   One entry per update worth telling, NEWEST FIRST, each carrying the version
   it arrived with (version.js) and the day that version went live. core.js
   remembers the newest version it has shown and later shows only what is
   above it. Not every version gets an entry: a fixed typo is not news, and a
   version without an entry shows nothing.

   Somebody who skipped several updates gets every entry since their last
   visit, each under its version and date. Old entries may be dropped from the
   bottom once nobody can still be catching up on them. test/lint.js checks
   the order, the formats, that no entry announces a version that is not out
   yet, and that both languages say the same number of things.

   The wording is the owner's (CLAUDE.md, "Neuigkeiten"). Plain text, one
   string per point, never markup: core.js writes them with textContent.
   Loaded as a plain script (no ES module) so the app also works via file://. */
window.NEWS = [
  {
    version: "1.1.0",
    date: "2026-12-13",
    de: [
      "„Design“ im Menü hat jetzt drei Stufen: wie das System, hell und dunkel. „Wie das System“ wechselt mit deinem Gerät — auf dem Handy wird das Logbuch also abends dunkel und morgens wieder hell.",
      "Wer früher einmal auf hell oder dunkel umgeschaltet hat, behält das. Zurück zu „wie das System“ geht es im Menü unter „Ansicht“.",
    ],
    en: [
      "“Theme” in the menu now has three settings: match the system, light and dark. “Match the system” changes along with your device — on a phone, the log turns dark in the evening and light again in the morning.",
      "If you switched to light or dark before, that choice stays. Back to “match the system” is in the menu under “View”.",
    ],
  },
  {
    version: "1.0.0",
    date: "2026-12-13",
    de: [
      "Neue Kampagne: Shadowland (MC65) — mit dem Gitter für die Schleichende Korruption und den Dunklen Schützlingen, die sich mit einem Klick durchstreichen.",
      "Das Logbuch lässt sich als App installieren und startet dann auch ohne Netz. Bietet dein Browser das an, steht unten auf der Seite „Als App installieren“.",
      "Neu in der Heldenliste: Elektra, Iron Fist, Jessica Jones und Luke Cage.",
    ],
    en: [
      "New campaign: Shadowland (MC65) — with the grid for Creeping Corruption and the Dark Protégés, struck out with a single click.",
      "The log installs as an app and then starts without a network too. Where your browser offers it, “Install as app” appears at the bottom of the page.",
      "New in the hero list: Elektra, Iron Fist, Jessica Jones and Luke Cage.",
    ],
  },
];
