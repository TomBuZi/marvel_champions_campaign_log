/* Marvel Champions — "Shadowland" (MC65) campaign log.

   The second campaign in this app whose log is the BACK COVER of the rulebook
   rather than a sheet of its own — page 20, in both editions, under
   "Kampagnenlogbuch" / "Campaign Log". MojoMania (MC39) was the first, and the
   two are the same publisher template: the four player blocks here are field
   for field the ones MC39 prints. What differs is everything below them.

   What the page prints:

     * four player blocks — identity, remaining hit points, and two numbered
       lines for a support or upgrade;
     * a grid asking "Was your Creeping Corruption OVERPOWERING?": rows P1 to
       P4 (S1 to S4 in German), each tinted in its player block's colour
       (the app does not reproduce those tints, see styles.css),
       against two columns, scenario 1 "Shadows in the Night" and scenario 2
       "Shadow Labyrinth";
     * six named boxes, "Dark Protégés removed from the Campaign" (drawn here
       as toggle buttons on the names themselves; renderProteges() says why).

   That is the whole sheet. There is no scenario table, no "completed", no
   progress, no notes field and no column for scenario 3, because the page has
   none: the finale's Victory step is "The players win the campaign!" and
   records nothing. Those absences are the sheet, not an omission.

   THE GRID LIVES ON THE PLAYER. On paper it is its own panel with a Player
   column, but that column is just the player list again, and the answer is
   about one player's own upgrade. So each player carries `overpowering`, and
   the panel draws one row per player that exists. Removing a player takes
   their row with them instead of leaving a grid keyed by position that now
   points at the wrong person — the same reasoning MC32 gives for its Role
   Upgrades. The panel itself stays where the paper puts it, beside the
   protégés, because that is where somebody holding the rulebook looks.

   No running count of corruption counters. Scenario 3's setup adds one per
   checked box, but the sheet prints no total, and a number on screen starts to
   read as a limit (MC32 says the same about its upgrade cap).

   DAREDEVIL AND ELEKTRA. Scenario 1's setup reads: "If Daredevil's name or
   Elektra's name is recorded for this campaign, check off the villain with
   that name." That is a consequence of an identity, so the app draws it: while
   a player's identity carries the name, that protégé is struck, and its button
   is locked pressed, with a note under the names that says why. The rule
   leaves no case in which the protégé stays, so there is nothing to undo
   there; the way out is the identity field.

   DERIVED, NOT STORED. The strike is worked out on every paint and never
   written into `proteges`. Storing it would store something derived from a
   free-text field that may still be half typed or later changed — a player who
   types "Daredevil" and then settles on another hero would be left with a
   protégé removed for no reason. So the record keeps only what was set by
   hand; a hand-set strike outlives the identity, a derived one goes with it.
   The printout prints the same union the screen shows. (The first version of
   this was a mere hint with a red ring and no strike; the strike says what the
   rule does, the ring only said "look here".)

   THE DIE. Which Dark Protégé a scenario faces is drawn at random from those
   still in the campaign, so the panel has a die: it draws one of the names
   not struck — by hand or by an identity — and shows it in a dialog, and
   confirming strikes it. Asked rather than struck outright, because the
   rulebook checks the protégé off at scenario 1's VICTORY, not when it is
   drawn: the dialog leaves that moment to the players, and a strike set too
   early is one click on the name from undone. The draw itself is not stored.
   It is a question; the answer is the strike, and the strike is what the
   sheet records.

   NO CARD TABLE. Both printed editions name the six protégés, and both name
   them in English, so there is no `de: null` here and nothing waiting for a
   German print. The keys are slugs made up here rather than marvelsdb codes:
   the Shadowland cards are not in marvelsdb-json-data yet. Only the keys are
   persisted, so swapping in codes later is a migrate(), not a rename.

   The German print was at hand, so every printed word below is already the
   German edition's — unlike MC27, there is no open translation work in this
   file.

   The campaign is played at standard or expert level, and the remaining hit
   points are what the level decides: they carry between scenarios only at
   expert level, so a standard game hides that field rather than asking for it.
   Hides, not clears — see `expert` below.

   emptyState() and normalize() must not touch the DOM — not at load time and
   not when called. CI exercises them headlessly to prove that normalize() is
   idempotent and that a fresh state round-trips unchanged.

   Loaded as a plain script (no ES module) so the app also works via file://. */
(function (global) {
  "use strict";

  var W = global.W;

  /* One to four players: cards are added as people join, so the sheet only ever
     shows as many as are actually playing. The paper sheet has to print four
     places; a screen does not. */
  var MAX_PLAYERS = 4;
  var HP_MAX = 99;
  var NAME_MAX = 60;

  /* The two boon lines, in the order the sheet numbers them. The key carries
     the scenario the line belongs to, because that is what the number means. */
  var BOONS = [
    { key: "boon1", label: "colBoon1" },
    { key: "boon2", label: "colBoon2" },
  ];

  /* The grid's two columns. Scenario 3 does not ask — there is no scenario
     after it to read the answer. */
  var SCENARIOS = [
    { key: "s1", label: "colScenario1", sub: "subScenario1" },
    { key: "s2", label: "colScenario2", sub: "subScenario2" },
  ];

  /* The six Dark Protégés in the sheet's reading order — left to right, then
     down, which both editions print identically. `identity` marks the two the
     scenario 1 setup ties to a player's identity. */
  var PROTEGES = [
    { key: "archpriestess", name: "Archpriestess" },
    { key: "daredevil", name: "Daredevil", identity: true },
    { key: "lady-bullseye", name: "Lady Bullseye" },
    { key: "elektra", name: "Elektra", identity: true },
    { key: "white-tiger", name: "White Tiger" },
    { key: "gorgon", name: "Gorgon" },
  ];

  // ---- Data ----------------------------------------------------------------
  function emptyState() {
    return {
      /* Standard or expert level. Only the display follows this: switching back
         to standard HIDES the remaining hit points, it does not clear them, so
         a sheet toggled by accident loses nothing. */
      expert: false,
      /* A fresh sheet starts with a single player; more are added as needed. */
      players: [newPlayer()],
      proteges: emptyProteges(),
    };
  }

  function newPlayer() {
    return { hero: "", deck: "", hp: null, boon1: "", boon2: "", overpowering: emptyOverpowering() };
  }

  function emptyOverpowering() {
    var out = {};
    SCENARIOS.forEach(function (sc) { out[sc.key] = false; });
    return out;
  }

  function emptyProteges() {
    var out = {};
    PROTEGES.forEach(function (p) { out[p.key] = false; });
    return out;
  }

  /* Never throws. Starts from emptyState() and overlays only what it
     recognises, so a hand-edited file, a foreign export or a truncated share
     link cannot produce an invalid sheet. Fields this sheet does not have —
     MC60's `scenarios`, MC21's `flags`, MC39's `longshot` — are simply never
     read, which is how they get dropped. */
  function normalize(raw) {
    raw = (raw && typeof raw === "object") ? raw : {};
    var out = emptyState();

    out.expert = W.coerceBool(raw.expert);

    /* One to four, whatever arrived: a sheet with nobody on it has no meaning,
       and more than four is not a thing the game does. */
    var players = Array.isArray(raw.players) ? raw.players : [];
    var count = Math.min(MAX_PLAYERS, Math.max(1, players.length));
    out.players = [];
    for (var i = 0; i < count; i++) {
      var p = (players[i] && typeof players[i] === "object") ? players[i] : {};
      /* Read by key, not by copying the object: an unknown scenario is dropped
         and a missing one reads as false. */
      var over = (p.overpowering && typeof p.overpowering === "object") ? p.overpowering : {};
      var overOut = emptyOverpowering();
      SCENARIOS.forEach(function (sc) { overOut[sc.key] = W.coerceBool(over[sc.key]); });
      out.players.push({
        hero: W.coerceText(p.hero, NAME_MAX),
        deck: W.coerceDeck(p.deck),
        hp: W.clampNumber(p.hp === "" ? null : p.hp, 0, HP_MAX),
        boon1: W.coerceText(p.boon1, NAME_MAX),
        boon2: W.coerceText(p.boon2, NAME_MAX),
        overpowering: overOut,
      });
    }

    /* Canonical output in the sheet's own order is what makes normalize() a
       fixpoint. */
    var proteges = (raw.proteges && typeof raw.proteges === "object") ? raw.proteges : {};
    PROTEGES.forEach(function (pr) {
      out.proteges[pr.key] = W.coerceBool(proteges[pr.key]);
    });

    return out;
  }

  function playerHasContent(player) {
    return !!player.hero.trim() || !!player.deck || player.hp != null ||
      !!player.boon1.trim() || !!player.boon2.trim() ||
      SCENARIOS.some(function (sc) { return player.overpowering[sc.key]; });
  }

  /* Printed starting hit points for a typed hero name, or null. Matched
     case-insensitively against both language names, so it also works when the
     name was typed rather than picked from the suggestions. */
  function startingHealth(name, lang) {
    var key = String(name || "").trim().toLowerCase();
    if (!key) return null;
    var heroes = global.HEROES || [];
    for (var i = 0; i < heroes.length; i++) {
      var h = heroes[i];
      if (String(h.en).toLowerCase() === key || (h.de && String(h.de).toLowerCase() === key)) {
        return h.health;
      }
    }
    return null;
  }

  /* The protégés scenario 1's setup strikes because a player's identity
     carries the name — whether or not they are also struck by hand, because
     the lock and the note have to say why even then. Compared trimmed and
     case-insensitively, the way startingHealth() matches a typed name — both
     editions print these two names identically, so there is no second
     spelling to try. DOM-free, so screen and printout share it. */
  function derivedProteges(state) {
    var names = {};
    state.players.forEach(function (p) {
      var key = p.hero.trim().toLowerCase();
      if (key) names[key] = true;
    });
    return PROTEGES.filter(function (pr) {
      return pr.identity && names[pr.name.toLowerCase()];
    });
  }

  /* What the die draws from: every protégé still in the campaign, which is
     every name not struck — neither by hand nor by an identity. */
  function availableProteges(state) {
    var derived = derivedProteges(state);
    return PROTEGES.filter(function (pr) {
      return !state.proteges[pr.key] && derived.indexOf(pr) === -1;
    });
  }

  // ---- Rendering -----------------------------------------------------------
  function panel(id, heading, action) {
    var section = W.el("section", "panel", { "data-section": id, "aria-labelledby": "h-" + id });
    var head = W.el("div", "panel-head");
    var h2 = W.el("h2", null, { id: "h-" + id });
    h2.textContent = heading;
    head.appendChild(h2);
    if (action) head.appendChild(action);
    section.appendChild(head);
    return section;
  }

  /* A labelled row inside a player card. */
  function fieldRow(labelText, control) {
    var row = W.el("div", "player-field");
    var label = W.el("label", "field-label");
    label.textContent = labelText;
    label.appendChild(control);
    row.appendChild(label);
    return row;
  }

  function render(root, ctx) {
    var t = ctx.t, lang = ctx.lang, state = ctx.state;

    /* Called from the identity fields as well as from the protégé buttons, so
       it is made here and handed down: whichever side changes, the strikes and
       the note follow. */
    function paintHint() { paintProteges(t, state); }

    root.appendChild(renderPlayers(t, lang, state, ctx, paintHint));

    /* The two lower panels side by side, in the order the paper prints them:
       .scenario-row is a two-column grid on a wide screen and one column on a
       narrow one. */
    var row = W.el("div", "scenario-row");
    row.appendChild(renderOverpowering(t, state, ctx));
    row.appendChild(renderProteges(t, state, ctx, paintHint));
    root.appendChild(row);

    paintHint();
  }

  /* The grid as printed: scenarios across, players down. One row per player
     that exists — see the file header for why the data sits on the player. */
  function renderOverpowering(t, state, ctx) {
    var section = panel("overpowering", t("secOverpowering"));

    var table = W.el("table", "sheet-table sl-table");
    var caption = W.el("caption", "sr-only");
    caption.textContent = t("secOverpowering");
    table.appendChild(caption);

    var thead = W.el("thead");
    var hrow = W.el("tr");
    var corner = W.el("th", null, { scope: "col" });
    corner.textContent = t("colPlayer");
    hrow.appendChild(corner);
    SCENARIOS.forEach(function (sc) {
      var th = W.el("th", null, { scope: "col" });
      th.textContent = t(sc.label);
      /* The scenario's name is printed under the number, smaller — kept as a
         line of its own so the header reads the way the paper does. */
      var sub = W.el("span", "sl-sub");
      sub.textContent = t(sc.sub);
      th.appendChild(sub);
      hrow.appendChild(th);
    });
    thead.appendChild(hrow);
    table.appendChild(thead);

    var tbody = W.el("tbody");
    state.players.forEach(function (player, i) {
      var tr = W.el("tr");
      var who = t("playerRow", String(i + 1));
      var rowHead = W.el("th", null, { scope: "row", title: who });
      rowHead.textContent = t("rowPlayer", String(i + 1));
      tr.appendChild(rowHead);

      SCENARIOS.forEach(function (sc) {
        var td = W.el("td", null, { "data-label": t(sc.label) });
        td.appendChild(W.checkbox({
          checked: player.overpowering[sc.key],
          /* Player and scenario both, because a bare checkbox in a grid is
             otherwise unnameable — and "S1" alone says nothing to a screen
             reader. */
          label: who + " – " + t(sc.label),
          onChange: function (next) {
            player.overpowering[sc.key] = next;
            ctx.save();
          },
        }));
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    section.appendChild(table);
    return section;
  }

  function renderProteges(t, state, ctx, paintHint) {
    /* In the panel head, where the players panel keeps "+ Player": an action
       on the whole set, not on one name. Its locked state is painted by
       paintProteges(), because what is left to draw changes with the
       identities as well as with the names. */
    var die = W.iconButton({
      glyph: "🎲",
      label: t("drawProtege"),
      onClick: function () {
        var pick = W.pickRandom(availableProteges(state));
        if (!pick) return;
        var body = document.createDocumentFragment();
        var name = W.el("p", "draw-name");
        var text = W.el("span", null, { lang: "en" });
        text.textContent = pick.name;
        name.appendChild(text);
        var hint = W.el("p", "hint");
        hint.textContent = t("drawProtegeHint");
        body.appendChild(name);
        body.appendChild(hint);
        W.confirmDialog({
          title: t("drawProtegeTitle"),
          body: body,
          confirmLabel: t("drawProtegeConfirm"),
          cancelLabel: t("cancel"),
          onConfirm: function () {
            state.proteges[pick.key] = true;
            ctx.save();
            paintHint();
          },
        });
      },
    });
    die.setAttribute("data-protege-die", "");
    var section = panel("proteges", t("secProteges"), die);
    /* Grouped under the panel heading, so a screen reader announces "Dark
       Protégés removed from the Campaign" once and then the plain names. */
    var row = W.el("div", "flag-row", { role: "group", "aria-labelledby": "h-proteges" });
    PROTEGES.forEach(function (pr) {
      /* The paper prints a box beside each name. Here the NAME is the control:
         a toggle button that strikes itself out. A strike already says "this
         one is gone", and a box beside it only said the same thing a second
         time. That is a decision about drawing, not about the record: it is
         still one boolean per printed box, and the printout keeps its [x].
         aria-pressed carries the state, and the stylesheet strikes on that
         attribute, so the look cannot drift from what a screen reader hears.
         The state is painted by paintProteges(), the same for the first paint
         and every later one, because it depends on the identities as well.
         Painted in place rather than by re-rendering, so the focus stays on
         the button just pressed. */
      var flag = W.el("button", "flag flag-toggle", {
        type: "button",
        "data-protege": pr.key,
      });
      /* The names stay English in both editions, as the villains do in MC60,
         so they carry the tag in either language. */
      var text = W.el("span", null, { lang: "en" });
      text.textContent = pr.name;
      flag.appendChild(text);
      /* Only the hand-set value is flipped; a derived strike locks the button,
         so this never runs against one. */
      flag.addEventListener("click", function () {
        state.proteges[pr.key] = !state.proteges[pr.key];
        ctx.save();
        paintHint();
      });
      row.appendChild(flag);
    });
    section.appendChild(row);
    /* Says why a name is struck and cannot be released, in the open rather
       than only in a tooltip. Empty — and therefore not drawn — while no
       identity strikes anything. */
    section.appendChild(W.el("p", "lock-note sl-hint", { role: "status" }));
    return section;
  }

  /* Rewritten in place rather than by re-rendering, which would take the focus
     out of the identity field being typed in. A derived strike is a lock in
     the app's usual sense — disabled, dashed, its reason in the title and in
     the note — and one-sided: it can only hold a name struck, never stop one
     from being struck by hand. */
  function paintProteges(t, state) {
    var derived = derivedProteges(state);
    PROTEGES.forEach(function (pr) {
      var flag = document.querySelector('[data-protege="' + pr.key + '"]');
      if (!flag) return;
      var locked = derived.indexOf(pr) !== -1;
      flag.setAttribute("aria-pressed", (state.proteges[pr.key] || locked) ? "true" : "false");
      flag.disabled = locked;
      flag.title = locked ? t("protegeHint", pr.name) : "";
    });
    var die = document.querySelector("[data-protege-die]");
    if (die) {
      die.disabled = availableProteges(state).length === 0;
      die.title = die.disabled ? t("drawProtegeNone") : t("drawProtege");
    }
    var note = document.querySelector(".sl-hint");
    if (note) {
      note.textContent = derived.length
        ? t("protegeHint", derived.map(function (pr) { return pr.name; }).join(", "))
        : "";
    }
  }

  function renderPlayers(t, lang, state, ctx, paintHint) {
    var addBtn = W.el("button", "btn btn-add", { type: "button" });
    addBtn.textContent = t("addPlayer");
    addBtn.disabled = state.players.length >= MAX_PLAYERS;
    addBtn.title = addBtn.disabled ? t("addPlayerFull") : t("addPlayer");
    addBtn.addEventListener("click", function () {
      if (state.players.length >= MAX_PLAYERS) return;
      state.players.push(newPlayer());
      ctx.save();
      /* A full re-render: the grid below gains a row as well. */
      ctx.rerender();
    });

    /* The expert switch sits here rather than in a panel of its own: the field
       it governs is in these cards, so the cause is next to what it reveals.
       A re-render, because a field appears and disappears. */
    var expertFlag = W.el("label", "flag");
    var expertText = W.el("span");
    expertText.textContent = t("lblExpert");
    expertFlag.appendChild(expertText);
    expertFlag.appendChild(W.checkbox({
      checked: state.expert,
      label: t("lblExpert"),
      onChange: function (next) {
        state.expert = next;
        ctx.save();
        ctx.rerender();
      },
    }));
    expertFlag.title = t("expertHint");

    var actions = W.el("div", "panel-actions");
    actions.appendChild(expertFlag);
    actions.appendChild(addBtn);

    var section = panel("players", t("secPlayers"), actions);
    /* Drives the column count in styles.css, so the layout follows how many
       players there are instead of how much room happens to be left. */
    var grid = W.el("div", "player-grid", { "data-players": String(state.players.length) });

    /* One shared <datalist> of hero names for all the slots. The identity field
       stays free text: the sheet is a fill-in field, and a hero the roster has
       not caught up with yet must remain typeable. */
    var heroes = global.HEROES || [];
    var listId = "hero-suggestions";
    grid.appendChild(W.dataList(listId, heroes.map(function (h) {
      return (lang === "de" && h.de) ? h.de : h.en;
    })));

    state.players.forEach(function (player, i) {
      var card = W.el("div", "player-card", { "data-player": String(i + 1) });
      var caption = t("playerRow", String(i + 1));

      var head = W.el("div", "player-head");
      var idLabel = W.el("div", "player-name");
      idLabel.textContent = caption;
      head.appendChild(idLabel);

      /* Removing the last player would leave a sheet with nobody on it, so that
         one stays put. Anything else goes, with a confirmation when there is
         something on the card to lose — the grid row counts, since it goes
         with the card. */
      var last = state.players.length <= 1;
      var del = W.iconButton({
        glyph: "×",
        label: caption + " – " + t("removePlayer"),
        disabled: last,
        lockReason: t("removePlayerLast"),
        onClick: function () {
          if (playerHasContent(player) && !window.confirm(t("confirmRemovePlayer"))) return;
          state.players.splice(i, 1);
          ctx.save();
          /* A full re-render, never a partial redraw: the cards below shift up
             and renumber, and so do the grid rows. */
          ctx.rerender();
        },
      });
      del.classList.add("player-remove");
      head.appendChild(del);
      card.appendChild(head);

      var heroInput = W.identityField({
        value: player.hero,
        deck: player.deck,
        label: caption + " – " + t("colIdentity"),
        placeholder: t("identityPlaceholder"),
        maxLength: NAME_MAX,
        listId: listId,
        lang: lang,
        t: t,
        toast: ctx.toast,
        onChange: function (nextHero, nextDeck) {
          player.hero = nextHero;
          player.deck = nextDeck;
          ctx.save();
          updateHpHint();
          markDuplicates();
          paintHint();
        },
      });
      card.appendChild(fieldRow(t("colIdentity"), heroInput));

      /* Expert only: the remaining hit points carry over into the next
         scenario, which is a rule the standard campaign does not have. */
      var hpField = null;
      if (state.expert) {
        hpField = W.numberField({
          value: player.hp,
          min: 0, max: HP_MAX,
          label: caption + " – " + t("colHp"),
          hint: startingHealth(player.hero, lang),
          onChange: function (next) { player.hp = next; ctx.save(); },
        });
        card.appendChild(fieldRow(t("colHp"), hpField));
      }

      /* Free text, and numbered: the card comes out of the player's own deck,
         so there is no printed set to offer, and the line it goes on says which
         scenario it was recorded after. */
      BOONS.forEach(function (boon) {
        card.appendChild(fieldRow(t(boon.label), W.textField({
          value: player[boon.key],
          label: caption + " – " + t(boon.label),
          placeholder: t("cardNamePlaceholder"),
          maxLength: NAME_MAX,
          onChange: function (next) { player[boon.key] = next; ctx.save(); },
        })));
      });

      /* The hero's printed starting hit points, as a reminder of what full
         health was. Rewritten in place rather than by re-rendering the panel,
         which would take the focus out of the field being typed in. */
      function updateHpHint() {
        if (!hpField) return;               // standard level: no such field
        var hint = hpField.querySelector(".num-hint");
        var h = startingHealth(player.hero, lang);
        hint.textContent = h ? "/ " + h : "";
      }

      grid.appendChild(card);
    });

    /* Two players cannot field the same hero — the campaign instructions say
       each player keeps their identity for the whole campaign. The paper sheet
       does not stop you, so neither do we, but a quiet marker beats silently
       allowing a typo to look correct. */
    function markDuplicates() {
      var counts = {};
      state.players.forEach(function (p) {
        var key = p.hero.trim().toLowerCase();
        if (key) counts[key] = (counts[key] || 0) + 1;
      });
      Array.prototype.forEach.call(grid.querySelectorAll(".player-card"), function (card, i) {
        var key = state.players[i].hero.trim().toLowerCase();
        var dupe = !!key && counts[key] > 1;
        card.classList.toggle("is-duplicate", dupe);
        var input = card.querySelector(".text-input");
        if (input) input.title = dupe ? t("duplicateHero") : "";
      });
    }
    markDuplicates();

    section.appendChild(grid);
    return section;
  }

  // ---- Print ---------------------------------------------------------------
  /* A plain text snapshot. Checkboxes become box glyphs drawn in CSS, so the
     printout does not depend on a font carrying a tick. */
  function renderPrint(root, ctx) {
    var t = ctx.t, state = ctx.state;

    var players = printSection(root, t("secPlayers"));
    /* First, because it decides what the rest of this section even means. */
    printLine(players, (state.expert ? "[x] " : "[ ] ") + t("lblExpert"));
    state.players.forEach(function (p, i) {
      if (!playerHasContent(p)) return;
      var line = t("playerRow", String(i + 1)) + ": " + (p.hero || "—");
      /* The hidden field stays out of the printout too, so a standard sheet
         does not print a rule it is not playing. */
      if (state.expert) {
        line += " · " + t("colHp") + ": " + (p.hp == null ? "—" : String(p.hp));
      }
      printLine(players, line);
      /* Its own line rather than another "·" segment: the address is long,
         and on paper it has to stay readable enough to type back in. */
      if (p.deck) {
        printLine(players, "  " + t("deckPrint") + ": " +
          global.MCDB.shortUrl(p.deck));
      }
      /* Both lines, empty or not: the number is the whole point, so a blank #1
         with a filled #2 has to stay readable as that. */
      BOONS.forEach(function (boon) {
        printLine(players, "  " + t(boon.label) + ": " + (p[boon.key] || "—"));
      });
    });

    /* One line per player, every player, set or not: an unchecked box is an
       answer too — it is what scenario 2's setup reads as "no counter". */
    var over = printSection(root, t("secOverpowering"));
    state.players.forEach(function (p, i) {
      printLine(over, t("rowPlayer", String(i + 1)) + ": " + SCENARIOS.map(function (sc) {
        return (p.overpowering[sc.key] ? "[x] " : "[ ] ") + t(sc.label);
      }).join(" · "));
    });

    /* Every protégé on its own line, removed or not: the ones still in the
       campaign are what the later setups draw from. A removed one is struck on
       paper too, as it is on screen — by hand or by an identity, the same
       union the screen draws. */
    var derived = derivedProteges(state);
    var proteges = printSection(root, t("secProteges"));
    PROTEGES.forEach(function (pr) {
      var on = state.proteges[pr.key] || derived.indexOf(pr) !== -1;
      var line = W.el("p", "print-line");
      line.appendChild(document.createTextNode(on ? "[x] " : "[ ] "));
      var name = W.el("span", on ? "struck" : null, { lang: "en" });
      name.textContent = pr.name;
      line.appendChild(name);
      proteges.appendChild(line);
    });
  }

  function printSection(root, heading) {
    var section = W.el("section", "print-section");
    var h2 = W.el("h2");
    h2.textContent = heading;
    section.appendChild(h2);
    root.appendChild(section);
    return section;
  }

  function printLine(parent, text) {
    var line = W.el("p", "print-line");
    line.textContent = text;
    parent.appendChild(line);
    return line;
  }

  // ---- Registration --------------------------------------------------------
  global.registerCampaign({
    id: "shadowland",
    code: "MC65",
    titleEn: "Shadowland",
    /* The German edition keeps the English title: "Der Szenario-Pack
       Shadowland". */
    titleDe: "Shadowland",
    theme: "shadowland",
    stateVersion: 1,

    emptyState: emptyState,
    normalize: normalize,
    render: render,
    renderPrint: renderPrint,

    helpDe: [
      "„Vorteil/Upgrade #1“ ist die Karte, die nach dem Sieg in Szenario 1 notiert wurde, „#2“ die nach Szenario 2 — infrage kommt ein Vorteil oder Upgrade mit Kosten von 2 oder weniger, aber keine Karte ohne Kosten. Der Aufbau von Szenario 2 bringt #1 wieder ins Spiel, der von Szenario 3 beide, und jede so ins Spiel gebrachte Karte kostet 1 Korruptionsmarker auf der Schleichenden Korruption.",
      "Das Gitter „Überwältigend“ hat eine Zeile je Spieler, und die Zeile gehört zum Spieler: wird er entfernt, geht sie mit. Der Aufbau von Szenario 2 liest die Spalte Szenario 1 — wer dort angekreuzt hat, legt 1 Korruptionsmarker. Der Aufbau von Szenario 3 zählt beide Spalten, 1 Marker je Kreuz.",
      "Die Dunklen Schützlinge sind Schalter: ein Klick auf den Namen streicht ihn durch, der Schützling ist dann aus der Kampagne entfernt — das ist das Kreuz, das der Bogen an dieser Stelle verlangt. Ein zweiter Klick nimmt es zurück. Der Aufbau von Szenario 1 streicht Daredevil oder Elektra, wenn ein Spieler diese Identität gewählt hat, und das übernimmt der Bogen: steht der Name in einer Identität, ist der Schützling durchgestrichen und bleibt es, solange die Identität bleibt. Gespeichert wird dieser Strich nicht — wird die Identität geändert, ist er wieder weg, außer er war vorher schon von Hand gesetzt. Der Sieg in Szenario 1 streicht außerdem den Schützling, der in diesem Szenario Schurke war. Ausgelost wird der mit dem 🎲 über den Namen: er zieht nur aus den Schützlingen, die noch nicht durchgestrichen sind, zeigt den gezogenen an und streicht ihn erst, wenn das bestätigt wird.",
    ],
    helpEn: [
      "“Support / Upgrade #1” is the card recorded after winning scenario 1 and “#2” the one after scenario 2 — a support or upgrade with a cost of 2 or less, never a card without a cost. Scenario 2's setup brings #1 back into play and scenario 3's brings back both, and every card put into play that way costs 1 corruption counter on the Creeping Corruption.",
      "The “Overpowering” grid has one row per player, and the row belongs to the player: remove them and it goes too. Scenario 2's setup reads the scenario 1 column — a checked player places 1 corruption counter. Scenario 3's setup counts both columns, 1 counter per check.",
      "The Dark Protégés are switches: a click on a name strikes it out, and that protégé is removed from the campaign — the check the sheet asks for at that spot. A second click takes it back. Scenario 1's setup strikes Daredevil or Elektra when a player has chosen that identity, and the sheet does that for you: while an identity carries the name, the protégé is struck and stays struck. That strike is not stored — change the identity and it is gone again, unless it had been set by hand before. Scenario 1's victory also strikes the protégé who was the villain in that scenario. The 🎲 above the names draws that villain: it only draws from the protégés not yet struck, shows the one drawn, and strikes it only once that is confirmed.",
    ],

    /* Deutsche Feldnamen: wörtlich vom gedruckten deutschen Bogen auf der
       Rückseite des Regelhefts (S. 20). Das gemeinsame Vokabular aller
       Kampagnen ist wörtlich aus mojomania.js übernommen, dessen Spielerblöcke
       dieselbe Vorlage sind. Ändert sich eine Beschriftung, migriert nichts —
       persistiert werden nur Feldschlüssel, nie Beschriftungen. */
    i18n: {
      de: {
        secPlayers: "Spieler-Informationen",
        /* Der Bogen setzt das Merkmal in Kapitälchen; die Wörter sind seine. */
        secOverpowering: "War deine Schleichende Korruption Überwältigend?",
        secProteges: "Aus der Kampagne entfernte Dunkle Schützlinge",

        /* "%s" = Spielernummer. */
        playerRow: "Spieler #%s",
        /* Der Zeilenkopf des Gitters, wie gedruckt: „S1“ bis „S4“. */
        rowPlayer: "S%s",
        colPlayer: "Spieler",
        colIdentity: "Identität",
        colHp: "Verbleibende Lebenspunkte",
        identityPlaceholder: "Held oder Deck-ID …",
        cardNamePlaceholder: "Kartenname …",
        lblExpert: "Expertenmodus",
        expertHint: "Nur auf Expertenstufe werden verbleibende Lebenspunkte festgehalten. Ausschalten blendet sie aus, löscht sie aber nicht.",
        addPlayer: "+ Spieler",
        addPlayerFull: "Mehr als vier Spieler kennt das Spiel nicht.",
        removePlayer: "Spieler entfernen",
        removePlayerLast: "Der letzte Spieler kann nicht entfernt werden.",
        confirmRemovePlayer: "Diesen Spieler samt Eintragungen entfernen?",
        duplicateHero: "Dieser Held ist schon einem anderen Spieler zugeordnet.",

        /* „Vorteil/Upgrade“ steht so auf diesem Bogen wie auf dem von MC39,
           und auch im Fließtext des Regelhefts („einen Vorteil oder ein
           Upgrade“). */
        colBoon1: "Vorteil/Upgrade #1",
        colBoon2: "Vorteil/Upgrade #2",

        colScenario1: "Szenario 1",
        subScenario1: "Schatten in der Nacht",
        colScenario2: "Szenario 2",
        subScenario2: "Schattenlabyrinth",

        /* "%s" = die Namen, kommagetrennt. Nicht gedruckt, sondern die App
           selbst — der Wortlaut lehnt sich an den Aufbau von Szenario 1 an. */
        protegeHint: "Durchgestrichen, weil ein Spieler diese Identität gewählt hat (Aufbau von Szenario 1): %s",

        /* Der Würfel über den Schützlingen. Nicht gedruckt, sondern die App. */
        drawProtege: "Einen Dunklen Schützling auslosen, der noch in der Kampagne ist",
        drawProtegeNone: "Alle Dunklen Schützlinge sind schon aus der Kampagne entfernt.",
        drawProtegeTitle: "Ausgeloster Dunkler Schützling",
        drawProtegeHint: "„Durchstreichen“ entfernt ihn aus der Kampagne. Ein Klick auf seinen Namen nimmt das wieder zurück.",
        drawProtegeConfirm: "Durchstreichen",
      },
      en: {
        secPlayers: "Player Information",
        secOverpowering: "Was your Creeping Corruption Overpowering?",
        secProteges: "Dark Protégés removed from the Campaign",

        playerRow: "Player #%s",
        rowPlayer: "P%s",
        colPlayer: "Player",
        colIdentity: "Identity",
        colHp: "Remaining hit points",
        identityPlaceholder: "Hero or deck ID …",
        cardNamePlaceholder: "Card name …",
        lblExpert: "Expert level",
        expertHint: "The remaining hit points are only recorded at expert level. Switching off hides them, it does not clear them.",
        addPlayer: "+ Player",
        addPlayerFull: "The game does not go beyond four players.",
        removePlayer: "Remove player",
        removePlayerLast: "The last player cannot be removed.",
        confirmRemovePlayer: "Remove this player along with what is filled in?",
        duplicateHero: "This hero is already assigned to another player.",

        colBoon1: "Support / Upgrade #1",
        colBoon2: "Support / Upgrade #2",

        colScenario1: "Scenario 1",
        subScenario1: "Shadows in the Night",
        colScenario2: "Scenario 2",
        subScenario2: "Shadow Labyrinth",

        protegeHint: "Struck out because a player has chosen that identity (scenario 1's setup): %s",

        /* The die above the protégés. Not printed; the app's own words. */
        drawProtege: "Draw a Dark Protégé still in the campaign at random",
        drawProtegeNone: "Every Dark Protégé has already been removed from the campaign.",
        drawProtegeTitle: "Dark Protégé drawn",
        drawProtegeHint: "“Strike out” removes it from the campaign. A click on its name takes that back.",
        drawProtegeConfirm: "Strike out",
      },
    },
  });
}(window));
