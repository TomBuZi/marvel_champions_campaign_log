/* What's new: shown once, in a dialog, to everybody who has used the app
   before and not yet seen it (core.js, maybeShowNews).

   One entry per update worth telling, NEWEST FIRST. The id is the update's
   date and is at the same time the version the dialog is about: core.js
   remembers the newest id it has shown, and an update that adds no entry
   shows nothing. That is deliberate — a fixed typo is not news — and it means
   there is no second version number anywhere to forget, the same reason sw.js
   has none. Two updates on one day: "2026-12-13-2" sorts after "2026-12-13".

   Somebody who skipped several updates gets every entry since their last
   visit, each under its own date. Old entries may be dropped from the bottom
   once nobody can still be catching up on them; test/lint.js checks the order,
   the id format and that both languages say the same number of things.

   Plain text, one string per point, never markup: core.js writes them with
   textContent. Loaded as a plain script (no ES module) so the app also works
   via file://. */
window.NEWS = [
  {
    id: "2026-12-13",
    de: [
      "Neue Kampagne: Shadowland (MC65) — mit dem Gitter für die Schleichende Korruption und den Dunklen Schützlingen, die sich mit einem Klick durchstreichen.",
      "Der 🎲 bei den Dunklen Schützlingen lost einen aus, der noch in der Kampagne ist, und streicht ihn erst durch, wenn du bestätigst.",
      "Das Logbuch lässt sich als App installieren und startet dann auch ohne Netz. Bietet dein Browser das an, steht unten auf der Seite „Als App installieren“.",
      "Der Pfeil am Identitätsfeld zeigt jetzt immer alle Helden. Wer ins Feld klickt, findet den Namen markiert und überschreibt ihn mit dem ersten Buchstaben.",
      "Age of Apocalypse: die Aufseher-Schergen streichen sich jetzt per Klick durch, wie auf dem Papier.",
      "Neu in der Heldenliste: Elektra, Iron Fist, Jessica Jones und Luke Cage.",
    ],
    en: [
      "New campaign: Shadowland (MC65) — with the grid for Creeping Corruption and the Dark Protégés, struck out with a single click.",
      "The 🎲 next to the Dark Protégés draws one still in the campaign and strikes it out only once you confirm.",
      "The log installs as an app and then starts without a network too. Where your browser offers it, “Install as app” appears at the bottom of the page.",
      "The arrow on the identity field now always shows every hero. Clicking into the field selects the name, so the first letter typed replaces it.",
      "Age of Apocalypse: the Overseer minions now strike themselves out with a click, the way they are crossed off on paper.",
      "New in the hero list: Elektra, Iron Fist, Jessica Jones and Luke Cage.",
    ],
  },
];
