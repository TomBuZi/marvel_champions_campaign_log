/* Reusable sheet controls, ported from the Neon Hope campaign log.

   Every campaign module renders its own panels but draws them from this
   toolbox, so a fix to the drag handling or the checkbox behaviour lands in all
   of them at once. Nothing here knows about a specific campaign: widgets take
   a value plus an onChange callback and never touch the log or storage.

   Loaded as a plain script (no ES module) so the app also works via file://. */
(function (global) {
  "use strict";

  /* A leading "~" marks a list entry as done (shown struck through). Depending
     on keyboard layout and dead-key handling, typing a tilde can yield one of
     several look-alike characters instead of ASCII "~", so accept those too.
     Zero-width characters may sneak in when text is pasted; skip them. */
  var STRIKE_RE = /^[\s\u200B-\u200D\uFEFF]*[~\u02DC\u02F7\u223C\u223F\u301C\uFF5E][ \t]?/;

  function el(tag, cls, attrs) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (attrs[k] != null) e.setAttribute(k, attrs[k]);
    });
    return e;
  }

  /* Split an entry into its "done" flag and the text to display: a leading
     tilde marks it as done and is not shown. Used by both the editor and the
     print sheet, so the two can never disagree about what counts as struck. */
  function splitStrike(raw) {
    var text = String(raw == null ? "" : raw);
    if (!STRIKE_RE.test(text)) return { struck: false, text: text };
    return { struck: true, text: text.replace(STRIKE_RE, "") };
  }

  /* Resize a textarea to fit its content (no scrollbar, no manual handle). */
  function autoGrow(ta) {
    ta.style.height = "auto";
    var border = ta.offsetHeight - ta.clientHeight; // top+bottom border (border-box)
    ta.style.height = (ta.scrollHeight + border) + "px";
  }

  // ---- Checkbox -----------------------------------------------------------
  /* cfg: { checked, label, tone?, disabled?, lockReason?, onChange(next) }
     `label` becomes the accessible name; pass the row and column together
     ("Art Museum Heist – Completed"), because a bare checkbox in a grid is
     otherwise unnameable. `disabled` keeps the mark visible but takes the
     control out of reach, and `lockReason` says why on hover. */
  function checkbox(cfg) {
    var box = el("input", "sheet-check" + (cfg.tone ? " tone-" + cfg.tone : "") +
      (cfg.disabled ? " is-locked" : ""),
      { type: "checkbox", "aria-label": cfg.label,
        title: cfg.disabled && cfg.lockReason ? cfg.lockReason : cfg.label });
    box.checked = !!cfg.checked;
    box.disabled = !!cfg.disabled;
    box.addEventListener("change", function () { cfg.onChange(box.checked); });
    return box;
  }

  // ---- Number field -------------------------------------------------------
  /* cfg: { value, min, max, label, hint?, onChange(next) }
     `value` and `next` are a number or null. Empty stays null rather than
     becoming 0: on the paper sheet a blank box means "nothing recorded yet",
     and a hero at 0 hit points is a very different statement. `hint` renders a
     dimmed suffix, used for the hero's printed starting hit points. */
  function numberField(cfg) {
    var wrap = el("span", "num-field");
    var input = el("input", "num-input", {
      type: "number", inputmode: "numeric",
      min: cfg.min == null ? null : String(cfg.min),
      max: cfg.max == null ? null : String(cfg.max),
      "aria-label": cfg.label, title: cfg.label,
    });
    input.value = cfg.value == null ? "" : String(cfg.value);
    var hint = el("span", "num-hint", { "aria-hidden": "true" });
    hint.textContent = cfg.hint ? "/ " + cfg.hint : "";
    input.addEventListener("input", function () {
      cfg.onChange(clampNumber(input.value, cfg.min, cfg.max));
    });
    /* Clamp on blur rather than on every keystroke: rewriting the field while
       someone is still typing "12" turns an intermediate "1" into a fight. */
    input.addEventListener("blur", function () {
      var v = clampNumber(input.value, cfg.min, cfg.max);
      input.value = v == null ? "" : String(v);
      cfg.onChange(v);
    });
    wrap.appendChild(input);
    wrap.appendChild(hint);
    return wrap;
  }

  /* Parse and clamp a field value into an integer or null. Shared by the
     widget and the campaign modules' normalize(), so a typed value and an
     imported one are treated identically. */
  function clampNumber(raw, min, max) {
    if (raw === "" || raw == null) return null;
    var n = Number(raw);
    if (!isFinite(n)) return null;
    n = Math.round(n);
    if (min != null && n < min) n = min;
    if (max != null && n > max) n = max;
    return n;
  }

  // ---- Text field ---------------------------------------------------------
  /* cfg: { value, label, placeholder?, maxLength?, onChange(next) }
     No suggestion list here: the one field that has one is the identity, and
     identityField() below brings its own. */
  function textField(cfg) {
    var input = el("input", "text-input", {
      type: "text", "aria-label": cfg.label, title: cfg.label,
      placeholder: cfg.placeholder || null,
      maxlength: cfg.maxLength == null ? null : String(cfg.maxLength),
      autocomplete: "off", spellcheck: "false",
    });
    input.value = cfg.value == null ? "" : String(cfg.value);
    input.addEventListener("input", function () { cfg.onChange(input.value); });
    input.addEventListener("blur", function () {
      input.value = input.value.trim();
      cfg.onChange(input.value);
    });
    return input;
  }

  /* A <datalist> of suggestions, to be appended once and referenced by id.
     No input points at it with `list` any more — suggestionList() reads it
     and draws the popup itself — but it stays the place the names live, so
     every module keeps building its roster the one way it always has. */
  function dataList(id, values) {
    var dl = el("datalist", null, { id: id });
    values.forEach(function (v) {
      dl.appendChild(el("option", null, { value: v }));
    });
    return dl;
  }

  // ---- Suggestion list ----------------------------------------------------
  /* The browser's own <datalist> popup, replaced. Its arrow filters by
     whatever the field holds, and no page can switch that off: with
     "Daredevil" on the sheet the arrow offered Daredevil and nothing else, so
     picking another hero meant deleting the name first. Here the arrow always
     offers the whole roster, and only what is TYPED filters it — the name
     already in the field is a value, not a search. ArrowDown and Alt+ArrowDown
     open the whole roster too; they are the arrow's keyboard twins.

     Entering the field selects the name in it, so the first key replaces it:
     in a field that holds one name, the usual next step is another name. Only
     on the way in — a click inside a field that already has the focus places
     the caret as it always did, or nobody could fix a typo.

     The native popup came with its semantics, so this one brings its own: the
     ARIA combobox pattern (role=combobox on the input, a listbox, the
     highlighted row as aria-activedescendant). The arrow button is out of the
     tab order, as in the APG example, because the keys above already do what
     it does from inside the field.

     Pointer presses inside the popup and on the arrow are kept from moving the
     focus. A blur would settle the field mid-pick, and on a phone a tap on the
     arrow would otherwise focus the input and slide the keyboard over the very
     list it just opened.

     Matching ignores case and accents, and the order is the roster's own: a
     list that reshuffles as you type is harder to scan than one that thins.

     cfg: { listId, label, toggleLabel, onPick(name) }
     Returns { node, setLocked(bool) }; node wraps the input, which must not
     have a parent yet. */
  var suggestSeq = 0;

  function foldName(s) {
    s = String(s).trim().toLowerCase();
    return s.normalize ? s.normalize("NFD").replace(/[̀-ͯ]/g, "") : s;
  }

  function suggestionList(input, cfg) {
    var doc = input.ownerDocument;
    var id = "suggest-" + (++suggestSeq);
    var node = el("div", "combo");
    var toggle = el("button", "combo-toggle", {
      type: "button", tabindex: "-1", "aria-label": cfg.toggleLabel,
      title: cfg.toggleLabel, "aria-controls": id, "aria-expanded": "false",
    });
    var list = el("ul", "combo-list", { id: id, role: "listbox", "aria-label": cfg.label });
    list.hidden = true;
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-controls", id);
    input.setAttribute("aria-expanded", "false");
    node.appendChild(input);
    node.appendChild(toggle);
    node.appendChild(list);

    var locked = false;
    var names = [];
    var active = -1;

    /* Read when the list opens, not when the field is built: the module
       appends its <datalist> to the same grid as the cards, and the order of
       those two steps is the module's business. */
    function roster() {
      var dl = doc.getElementById(cfg.listId);
      return dl ? Array.prototype.map.call(dl.options, function (o) { return o.value; }) : [];
    }

    function isOpen() { return !list.hidden; }

    /* `typed` null means "everything", which is what the arrow asks for. */
    function open(typed) {
      if (locked) return;
      var needle = typed == null ? "" : foldName(typed);
      names = roster().filter(function (n) {
        return !needle || foldName(n).indexOf(needle) !== -1;
      });
      /* Nothing matches: no popup at all, rather than an empty box. The field
         takes free text, so a name the roster lacks is not an error. */
      if (!names.length) { close(); return; }
      var current = foldName(input.value);
      var start = -1;
      list.innerHTML = "";
      names.forEach(function (name, i) {
        var row = el("li", "combo-option", { id: id + "-" + i, role: "option", "aria-selected": "false" });
        row.textContent = name;
        /* The hero on the sheet is marked in the full roster and the
           highlight starts on it, so ArrowDown goes on from where the sheet
           stands instead of from the top of seventy names. */
        if (current && foldName(name) === current) {
          row.classList.add("is-current");
          if (typed == null) start = i;
        }
        /* preventDefault: every module wraps the field in a <label>, and a
           click on plain content inside a label is forwarded to its input —
           which would focus it and, on a phone, raise the keyboard over
           the sheet after the pick is already made. */
        row.addEventListener("click", function (ev) { ev.preventDefault(); pick(name); });
        list.appendChild(row);
      });
      list.hidden = false;
      node.classList.add("is-open");
      input.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-expanded", "true");
      /* Upwards when the room below is short and there is more above — on a
         phone the keyboard takes the lower half, and visualViewport is the
         part of the page that is still visible. */
      var vv = global.visualViewport;
      var bottom = vv ? vv.offsetTop + vv.height : global.innerHeight;
      var box = input.getBoundingClientRect();
      node.classList.toggle("opens-up", bottom - box.bottom < 200 && box.top > bottom - box.bottom);
      setActive(start);
      if (start >= 0) {
        var row = list.children[start];
        list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
      }
      doc.addEventListener("mousedown", onOutside, true);
    }

    function close() {
      if (!isOpen()) return;
      list.hidden = true;
      list.innerHTML = "";
      names = [];
      active = -1;
      node.classList.remove("is-open");
      input.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-expanded", "false");
      input.removeAttribute("aria-activedescendant");
      doc.removeEventListener("mousedown", onOutside, true);
    }

    function onOutside(ev) {
      if (!node.contains(ev.target)) close();
    }

    function setActive(i) {
      var prev = list.children[active];
      if (prev) { prev.classList.remove("is-active"); prev.setAttribute("aria-selected", "false"); }
      active = i;
      var row = list.children[i];
      if (!row) { input.removeAttribute("aria-activedescendant"); return; }
      row.classList.add("is-active");
      row.setAttribute("aria-selected", "true");
      input.setAttribute("aria-activedescendant", row.id);
      if (row.offsetTop < list.scrollTop) list.scrollTop = row.offsetTop;
      else if (row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight) {
        list.scrollTop = row.offsetTop + row.offsetHeight - list.clientHeight;
      }
    }

    function pick(name) {
      close();
      cfg.onPick(name);
    }

    toggle.addEventListener("mousedown", function (ev) { ev.preventDefault(); });
    toggle.addEventListener("click", function () {
      if (isOpen()) close(); else open(null);
    });
    list.addEventListener("mousedown", function (ev) { ev.preventDefault(); });

    input.addEventListener("input", function () {
      if (locked) return;
      open(input.value);
    });
    input.addEventListener("blur", close);

    /* Registered before the field's own key handlers, so that Enter on a
       highlighted row is a pick and not also the field's "settle now". */
    input.addEventListener("keydown", function (ev) {
      if (locked) return;
      var key = ev.key;
      if (key === "ArrowDown" || key === "Down") {
        ev.preventDefault();
        if (!isOpen()) { open(null); return; }
        if (!ev.altKey) setActive(Math.min(active + 1, names.length - 1));
      } else if (key === "ArrowUp" || key === "Up") {
        if (!isOpen()) return;
        ev.preventDefault();
        if (ev.altKey) close(); else setActive(Math.max(active - 1, 0));
      } else if (key === "Enter") {
        if (isOpen() && active >= 0) {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          pick(names[active]);
        } else {
          close();
        }
      } else if (key === "Escape" || key === "Esc") {
        /* Only when there is a popup to close: otherwise Escape belongs to
           whatever is around the field, a dialog for instance. */
        if (isOpen()) { ev.preventDefault(); ev.stopPropagation(); close(); }
      } else if (key === "Tab") {
        close();
      }
    });

    var enteringByPointer = false;
    input.addEventListener("mousedown", function () {
      enteringByPointer = doc.activeElement !== input;
    });
    input.addEventListener("focus", function () { input.select(); });
    /* The click that focused the field would put the caret where it landed
       on mouseup and undo the selection; only that first one is held back. */
    input.addEventListener("mouseup", function (ev) {
      if (!enteringByPointer) return;
      enteringByPointer = false;
      ev.preventDefault();
    });

    return {
      node: node,
      setLocked: function (next) {
        locked = !!next;
        toggle.hidden = locked;
        if (locked) close();
      },
    };
  }

  // ---- Identity field -----------------------------------------------------
  /* The hero, plus the MarvelCDB deck they were built in. cfg:
       { value, deck, label, placeholder?, maxLength?, listId?, lang, t,
         toast?, onChange(hero, deck) }

     One field, three ways to fill it: a hero off the suggestion list, any free
     text, or a MarvelCDB deck — a bare id ("1213577") or a full link to one.
     A deck reference is reduced to its id, the id is what gets stored, and the
     hero behind it is fetched so the name need not be typed twice.

     Only the id is kept, never the pasted address: the link is rebuilt from it
     (marvelcdb.js), so no imported sheet can smuggle a link to somewhere else.

     Nothing typed is ever thrown away. Recognising a deck puts the field back
     to the hero it held before and lets the lookup overwrite it; a lookup that
     fails leaves that value standing and says so. The id and its link stay
     either way — a deck link that cannot be read is still a deck link.

     A linked deck locks the field: see syncLock() for why, and note that the
     lock is unconditional. It holds even when the lookup failed and the name
     is therefore not the deck's — because the alternative is a field that is
     sometimes editable with a link attached, and then nobody can tell by
     looking whether the name they see came from the deck or from a keyboard.
     The × is one click away and gives the field back. */
  function identityField(cfg) {
    var t = cfg.t;
    var maxLength = cfg.maxLength || 0;
    var hero = cfg.value == null ? "" : String(cfg.value);
    var deck = cfg.deck ? String(cfg.deck) : "";
    var chip = null;

    var wrap = el("div", "identity-field");
    /* No `maxlength` on the element, unlike textField: a pasted deck link runs
       to about ninety characters and the browser would cut it before anyone
       got to look at it — the paste would fail to be recognised and the reason
       would be invisible. Free text is capped on commit instead, which lands
       on the same length normalize() uses. */
    var input = el("input", "text-input", {
      type: "text", "aria-label": cfg.label, title: cfg.label,
      placeholder: cfg.placeholder || null,
      autocomplete: "off", spellcheck: "false",
    });
    input.value = hero;
    /* Built before any key handler of this field is registered: the list's
       Enter has to run first. A pick goes through settle(), the same door a
       typed name goes through, so a picked hero is committed the same way. */
    var combo = cfg.listId ? suggestionList(input, {
      listId: cfg.listId,
      label: t("heroList"),
      toggleLabel: t("heroListShow"),
      onPick: function (name) { input.value = name; settle(); },
    }) : null;
    wrap.appendChild(combo ? combo.node : input);

    /* While a deck is linked the hero comes FROM that deck, so the field stops
       taking input and the suggestion list goes away, arrow and all — a name
       typed over the top would quietly disagree with the link right under it,
       and the sheet would assert two different heroes at once. The × is the
       way back: clear the link and the field is free again.

       Read-only rather than disabled on purpose: the value stays selectable,
       copyable and in the accessibility tree, and a locked identity is still
       something you want to be able to read out. */
    function syncLock() {
      var locked = !!deck;
      input.readOnly = locked;
      input.classList.toggle("is-locked", locked);
      /* The arrow goes, not merely the popup: an offer that cannot be
         accepted is worse than no offer. */
      if (combo) combo.setLocked(locked);
    }

    /* Saying why, at the moment someone finds out. The reason cannot live in
       the field's `title`: the campaign modules rewrite that on every change
       to flag duplicate heroes, so it would be gone by the time anyone
       hovered. A locked field that simply swallows keystrokes is the kind of
       silence this project keeps deciding against. */
    input.addEventListener("keydown", function (ev) {
      if (!input.readOnly || !cfg.toast) return;
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;   // copy, select all
      if (ev.key.length !== 1 && ev.key !== "Backspace" && ev.key !== "Delete") return;
      cfg.toast(t("deckLocksIdentity"));
    });

    function isRef(raw) {
      return global.MCDB ? global.MCDB.parseRef(raw) : null;
    }

    /* While a deck reference is sitting in the field it is not a hero's name,
       so it is not committed as one — the sheet would otherwise carry half a
       URL as an identity until the field is left. */
    input.addEventListener("input", function () {
      if (isRef(input.value)) return;
      /* Capped but not trimmed: trimming on every keystroke eats the space
         someone is typing between two words. Blur does the full clean-up. */
      hero = maxLength ? input.value.slice(0, maxLength) : input.value;
      cfg.onChange(hero, deck);
    });
    input.addEventListener("blur", settle);
    /* Enter settles the field without waiting for the focus to move, which is
       what someone who just pasted a link expects. */
    input.addEventListener("keydown", function (ev) {
      if (ev.key !== "Enter") return;
      ev.preventDefault();
      settle();
    });

    function settle() {
      var id = isRef(input.value);
      if (id) {
        input.value = hero;
        setDeck(id);
        lookUp(id);
        return;
      }
      hero = coerceText(input.value, maxLength);
      input.value = hero;
      cfg.onChange(hero, deck);
    }

    function setDeck(next) {
      deck = next || "";
      cfg.onChange(hero, deck);
      syncLock();
      drawChip();
    }

    function lookUp(id) {
      if (!global.MCDB) return;
      var was = hero;
      input.classList.add("is-resolving");
      global.MCDB.lookup(id, cfg.lang).then(function (name) {
        input.classList.remove("is-resolving");
        /* The deck may have been dropped while the answer was in flight —
           paste a link, change your mind, hit the ×. Landing the name then
           would leave a hero on the sheet belonging to no deck at all.

           The second half is redundant today, because the field is locked for
           as long as a deck is linked and so the hero cannot change underneath
           a pending lookup. It stays as the guard it would have to be if that
           lock were ever relaxed: a name someone typed themselves outranks one
           that arrived late. */
        if (id !== deck || hero !== was) return;
        if (!name) {
          if (cfg.toast) cfg.toast(t("deckLookupFailed", id));
          return;
        }
        hero = name;
        input.value = name;
        cfg.onChange(hero, deck);
      });
    }

    /* Redrawn in place rather than by re-rendering the panel: the lookup lands
       asynchronously, possibly while another field is being typed in, and a
       re-render would take the focus out of it. */
    function drawChip() {
      if (chip) { wrap.removeChild(chip); chip = null; }
      if (!deck || !global.MCDB) return;
      chip = el("div", "deck-chip");
      var link = el("a", "deck-link", {
        href: global.MCDB.deckUrl(deck),
        target: "_blank", rel: "noopener noreferrer",
        title: t("deckOpen", deck),
      });
      link.textContent = t("deckChip", deck);
      /* The bare id, not the address: the id is what this very field takes on
         the next sheet and what MarvelCDB's own search takes, and the address
         is already one click away on the link beside it. */
      var copy = iconButton({
        glyph: "⧉",
        label: t("deckCopy", deck),
        onClick: function () {
          copyText(deck).then(function (ok) {
            if (ok) { if (cfg.toast) cfg.toast(t("deckCopied", deck)); return; }
            /* No clipboard to write to: show the id so it can still be copied
               by hand rather than letting the click end in nothing. */
            global.prompt(t("deckCopyManual"), deck);
          });
        },
      });
      copy.classList.add("deck-copy");
      /* Clearing the deck keeps the hero: the name was typed or looked up, and
         losing it because the link went is not what the × promises. */
      var clear = iconButton({
        glyph: "×",
        label: t("deckClear", deck),
        onClick: function () { setDeck(""); },
      });
      clear.classList.add("deck-clear");
      chip.appendChild(link);
      chip.appendChild(copy);
      chip.appendChild(clear);
      wrap.appendChild(chip);
    }

    syncLock();
    drawChip();
    return wrap;
  }

  // ---- Select with mutual exclusion ---------------------------------------
  /* One <select> out of a fixed pool. cfg:
       { value, options: [{value,label,lang?,group?}], placeholder, label,
         onChange(next) }
     Mutual exclusion across a set of these selects is applied afterwards by
     syncUnique(), which needs them all to exist first.

     `group` opens an <optgroup> whenever it changes from one option to the
     next, so the pool has to arrive already sorted by it. Omit it and the list
     stays flat, which is what every caller before MC16 does. It exists because
     an <option> carries exactly ONE lang attribute: folding a translated
     qualifier into the label ("Panzerung (Unit-Kosten 4)") would tag German
     words as English on every entry whose name is not translated yet. In the
     group label that qualifier is out of the option's way. */
  function poolSelect(cfg) {
    var sel = el("select", "pool-select", { "aria-label": cfg.label, title: cfg.label });
    var ph = el("option", null, { value: "" });
    ph.textContent = cfg.placeholder;
    sel.appendChild(ph);
    var group = null, into = sel;
    cfg.options.forEach(function (o) {
      if (o.group !== group) {
        group = o.group;
        into = group == null ? sel : el("optgroup", null, { label: group });
        if (into !== sel) sel.appendChild(into);
      }
      var opt = el("option", null, { value: o.value, lang: o.lang || null });
      opt.textContent = o.label;
      into.appendChild(opt);
    });
    sel.value = cfg.value || "";
    sel.addEventListener("change", function () { cfg.onChange(sel.value); });
    return sel;
  }

  /* Disable, in every select of the group, the options already chosen in one
     of the others — keeping the placeholder and each select's own value
     selectable. Straight port of the roster picker in the template. */
  function syncUnique(selects) {
    var taken = selects.map(function (s) { return s.value; })
      .filter(function (v) { return v; });
    selects.forEach(function (s) {
      Array.prototype.forEach.call(s.options, function (opt) {
        opt.disabled = !!opt.value && opt.value !== s.value && taken.indexOf(opt.value) !== -1;
      });
    });
  }

  // ---- Icon button --------------------------------------------------------
  /* A small square button carrying one glyph. cfg:
       { glyph, label, disabled?, lockReason?, onClick }
     The glyph is decoration — `label` is what carries the meaning, so it
     becomes both the accessible name and the tooltip. */
  function iconButton(cfg) {
    var b = el("button", "icon-btn", {
      type: "button", "aria-label": cfg.label,
      title: cfg.disabled && cfg.lockReason ? cfg.lockReason : cfg.label,
    });
    b.textContent = cfg.glyph;
    b.disabled = !!cfg.disabled;
    b.addEventListener("click", cfg.onClick);
    return b;
  }

  /* One item out of a list, uniformly at random; null for an empty list. */
  function pickRandom(items) {
    if (!items || !items.length) return null;
    return items[Math.floor(Math.random() * items.length)];
  }

  // ---- Confirmation dialog ------------------------------------------------
  /* A modal question with one way forward and one way back, for a result the
     app proposes and the player accepts — so far a die's draw that would
     strike a name. cfg:
       { title, body: Node, confirmLabel, cancelLabel, onConfirm() }

     Built per question and removed when it closes, so no markup waits in
     index.html for a campaign that may never be open. A native <dialog>, for
     what it does without a line here: showModal() keeps the focus inside, Esc
     is its "cancel", and on closing the focus goes back to whatever opened it.

     The confirm button takes the focus: the question is asked because the
     answer is usually yes, and nothing a caller confirms here is beyond a
     click to undo. A caller that ever needs a riskier question needs a
     different default, not this one with a flag. */
  var dialogSeq = 0;

  function confirmDialog(cfg) {
    var n = ++dialogSeq;
    var dlg = el("dialog", "dialog confirm-dialog", {
      "aria-labelledby": "confirm-title-" + n, "aria-describedby": "confirm-body-" + n,
    });
    var title = el("h2", null, { id: "confirm-title-" + n });
    title.textContent = cfg.title;
    var body = el("div", "confirm-body", { id: "confirm-body-" + n });
    body.appendChild(cfg.body);
    var actions = el("div", "dialog-actions");
    var no = el("button", "btn", { type: "button" });
    no.textContent = cfg.cancelLabel;
    var yes = el("button", "btn btn-primary", { type: "button", autofocus: "" });
    yes.textContent = cfg.confirmLabel;
    no.addEventListener("click", function () { dlg.close(); });
    yes.addEventListener("click", function () {
      dlg.close();
      cfg.onConfirm();
    });
    dlg.addEventListener("close", function () {
      if (dlg.parentNode) dlg.parentNode.removeChild(dlg);
    });
    actions.appendChild(no);
    actions.appendChild(yes);
    dlg.appendChild(title);
    dlg.appendChild(body);
    dlg.appendChild(actions);
    document.body.appendChild(dlg);
    dlg.showModal();
    return dlg;
  }

  // ---- Progress row -------------------------------------------------------
  /* A row of N boxes acting as a 0..N counter. cfg:
       { value, steps: [label], labelFor(i), disabled?, lockReason?, onChange(next) }
     Clicking a box sets the counter to that box; clicking the current top box
     lowers it by one, which is the only way back to zero. `steps` carries one
     label per box, so the last box can read "Failed" instead of "3".
     `disabled` freezes the row: the marks stay exactly as they are and stay
     legible, but the boxes cannot be operated and drop out of the tab order. */
  function progressRow(cfg) {
    var wrap = el("div", "progress-row" + (cfg.disabled ? " is-locked" : ""));
    cfg.steps.forEach(function (stepLabel, i) {
      var n = i + 1;
      var box = el("button", "progress-box" + (n <= cfg.value ? " filled" : "") +
        (i === cfg.steps.length - 1 ? " last" : ""),
        { type: "button", "aria-label": cfg.labelFor(n),
          title: cfg.disabled && cfg.lockReason ? cfg.lockReason : cfg.labelFor(n),
          "aria-pressed": n <= cfg.value ? "true" : "false" });
      box.textContent = stepLabel;
      box.disabled = !!cfg.disabled;
      box.addEventListener("click", function () {
        cfg.onChange(cfg.value === n ? n - 1 : n);
      });
      wrap.appendChild(box);
    });
    return wrap;
  }

  // ---- Pointer-based drag & drop for string lists -------------------------
  // Works with mouse, touch and pen through one implementation. `entryLists`
  // maps each list id to its live array + metadata; `dragState` tracks the
  // source of the current drag.
  var dragState = null;          // { listId, index, group }
  var entryLists = {};           // listId -> { group, getArray, canReceive, redraw }
  var autoScrollRAF = null;
  var lastPointerY = 0;
  /* Called after a drag moved something, so the app can persist. Set once by
     core.js; a no-op keeps the widgets usable in isolation. */
  var onCommit = function () {};

  /* Drop every registration whose id starts with `prefix`. Called before a
     re-render so lists that no longer exist cannot receive a drop. */
  function forgetLists(prefix) {
    Object.keys(entryLists).forEach(function (id) {
      if (id.indexOf(prefix) === 0) delete entryLists[id];
    });
  }

  function clearDragCues() {
    dragState = null;
    stopAutoScroll();
    document.body.className = document.body.className.split(/\s+/)
      .filter(function (c) { return c && c.indexOf("dnd-") !== 0; }).join(" ");
    document.querySelectorAll(".entry-row.dragging, .entry-row.drop-before, .entry-row.drop-after")
      .forEach(function (r) { r.classList.remove("dragging", "drop-before", "drop-after"); });
    document.querySelectorAll(".entry-list.drop-active")
      .forEach(function (l) { l.classList.remove("drop-active"); });
  }

  /* Move the dragged item into list `dstListId` at `targetIndex` (reorder
     within a list, or a cross-list move for the same group). */
  function moveEntry(dstListId, targetIndex) {
    if (!dragState) return;
    var src = entryLists[dragState.listId], dst = entryLists[dstListId];
    if (!src || !dst || src.group !== dst.group) return;
    if (dstListId === dragState.listId) {
      var arr = dst.getArray(), from = dragState.index;
      if (from < 0 || from >= arr.length) return;
      if (targetIndex > from) targetIndex--;
      if (targetIndex === from) return;
      arr.splice(targetIndex, 0, arr.splice(from, 1)[0]);
      dst.redraw();
    } else {
      if (!dst.canReceive()) return;
      var item = src.getArray().splice(dragState.index, 1)[0];
      if (item === undefined) return;
      dst.getArray().splice(targetIndex, 0, item);
      src.redraw();
      dst.redraw();
    }
    onCommit();
  }

  /* Resolve the drop target under a viewport point, or null. */
  function resolveTarget(x, y) {
    if (!dragState) return null;
    var elu = document.elementFromPoint(x, y);
    if (!elu || !elu.closest) return null;
    var listEl = elu.closest(".entry-list");
    if (!listEl) return null;
    var dstId = listEl.getAttribute("data-list-id");
    var dst = entryLists[dstId];
    if (!dst || dst.group !== dragState.group) return null;
    if (dstId !== dragState.listId && !dst.canReceive()) return null;
    var rows = Array.prototype.filter.call(listEl.children, function (c) {
      return c.classList && c.classList.contains("entry-row");
    });
    var row = elu.closest(".entry-row");
    if (row && rows.indexOf(row) !== -1) {
      var rect = row.getBoundingClientRect();
      var after = (y - rect.top) > rect.height / 2;
      return { listId: dstId, index: rows.indexOf(row) + (after ? 1 : 0), rowEl: row, after: after };
    }
    return { listId: dstId, index: dst.getArray().length, listEl: listEl };
  }

  /* Paint insertion cues for a resolved target (or clear them). */
  function paintCues(target) {
    document.querySelectorAll(".entry-row.drop-before, .entry-row.drop-after")
      .forEach(function (r) { r.classList.remove("drop-before", "drop-after"); });
    document.querySelectorAll(".entry-list.drop-active")
      .forEach(function (l) { l.classList.remove("drop-active"); });
    if (!target) return;
    if (target.rowEl) target.rowEl.classList.add(target.after ? "drop-after" : "drop-before");
    else if (target.listEl) target.listEl.classList.add("drop-active");
  }

  /* Auto-scroll the page while dragging near the top/bottom viewport edges. */
  function startAutoScroll() {
    if (autoScrollRAF || typeof requestAnimationFrame !== "function") return;
    var step = function () {
      var margin = 64, h = window.innerHeight || 0, dy = 0;
      if (lastPointerY < margin) dy = -Math.ceil((margin - lastPointerY) / 5);
      else if (lastPointerY > h - margin) dy = Math.ceil((lastPointerY - (h - margin)) / 5);
      if (dy) window.scrollBy(0, dy);
      autoScrollRAF = requestAnimationFrame(step);
    };
    autoScrollRAF = requestAnimationFrame(step);
  }
  function stopAutoScroll() {
    if (autoScrollRAF && typeof cancelAnimationFrame === "function") cancelAnimationFrame(autoScrollRAF);
    autoScrollRAF = null;
  }

  /* Generic editable string-list field: rows of text inputs (or textareas)
     with drag&drop reorder, per-row remove and an add button.
     Rules: the add button is disabled while an empty entry exists, and an
     entry that is emptied and blurred is removed. Items can be dragged within
     a list to reorder, or between lists of the same `group` when the target
     list's canReceive() allows it.
     cfg: { listId, group, getArray, placeholder, addLabel, removeLabel,
            dragLabel, removeConfirm?, label?, multiline?, fieldClass?,
            canReceive?, canAdd?, onChange? } */
  function stringList(cfg) {
    var field = el("div", "field " + (cfg.fieldClass || ""));
    if (cfg.label) {
      var label = el("label");
      label.textContent = cfg.label;
      field.appendChild(label);
    }

    var list = el("div", "entry-list",
      { "data-list-id": cfg.listId, "data-group": cfg.group });
    var inputSel = cfg.multiline ? "textarea" : "input";
    var canReceive = cfg.canReceive || function () { return true; };

    function sizeAll() {
      if (cfg.multiline) list.querySelectorAll("textarea").forEach(autoGrow);
    }
    function updateAddState() {
      var hasEmpty = cfg.getArray().some(function (v) { return !String(v).trim(); });
      add.disabled = hasEmpty || (cfg.canAdd ? !cfg.canAdd() : false);
    }

    function draw() {
      list.innerHTML = "";
      cfg.getArray().forEach(function (val, i) {
        var row = el("div", "entry-row");

        var grip = el("span", "entry-drag", { title: cfg.dragLabel, "aria-hidden": "true" });
        grip.textContent = "⠿";
        grip.addEventListener("pointerdown", function (e) {
          if (e.button != null && e.button > 0) return;  // primary button / touch only
          e.preventDefault();
          dragState = { listId: cfg.listId, index: i, group: cfg.group };
          row.classList.add("dragging");
          document.body.classList.add("dnd-" + cfg.group); // reveal empty drop zones
          lastPointerY = e.clientY;
          startAutoScroll();
          var pointerId = e.pointerId;
          try { if (grip.setPointerCapture) grip.setPointerCapture(pointerId); } catch (_) {}
          var pending = null;
          function onMove(ev) {
            lastPointerY = ev.clientY;
            pending = resolveTarget(ev.clientX, ev.clientY);
            paintCues(pending);
          }
          function finish(apply) {
            grip.removeEventListener("pointermove", onMove);
            grip.removeEventListener("pointerup", onUp);
            grip.removeEventListener("pointercancel", onCancel);
            try { if (grip.releasePointerCapture) grip.releasePointerCapture(pointerId); } catch (_) {}
            if (apply && pending) moveEntry(pending.listId, pending.index);
            clearDragCues();
          }
          function onUp() { finish(true); }
          function onCancel() { finish(false); }
          grip.addEventListener("pointermove", onMove);
          grip.addEventListener("pointerup", onUp);
          grip.addEventListener("pointercancel", onCancel);
        });

        var input = el(inputSel, "entry-input");
        if (cfg.multiline) input.setAttribute("rows", "1");
        else input.setAttribute("type", "text");
        input.placeholder = cfg.placeholder;

        // A leading "~" marks the entry as "done": while the field is not
        // focused it is shown struck-through with the "~" hidden; on focus the
        // raw text (with the "~") returns for editing.
        function showStruck() {
          var s = splitStrike(cfg.getArray()[i]);
          input.value = s.text;
          if (s.struck) input.classList.add("struck");
          else input.classList.remove("struck");
          if (cfg.multiline) autoGrow(input);
        }
        function showRaw() {
          input.classList.remove("struck");
          input.value = String(cfg.getArray()[i] || "");
          if (cfg.multiline) autoGrow(input);
        }
        showStruck();

        input.addEventListener("input", function () {
          cfg.getArray()[i] = input.value;
          if (cfg.multiline) autoGrow(input);
          updateAddState();
          if (cfg.onChange) cfg.onChange();
          onCommit();
        });
        input.addEventListener("focus", showRaw);
        input.addEventListener("blur", function () {
          var a = cfg.getArray();
          if (i < a.length && !String(a[i]).trim()) {
            a.splice(i, 1);
            onCommit();
            draw();
          } else {
            showStruck();
          }
        });

        var remove = el("button", "entry-remove",
          { type: "button", "aria-label": cfg.removeLabel, title: cfg.removeLabel });
        remove.textContent = "×";
        remove.addEventListener("click", function () {
          var arr = cfg.getArray();
          // Confirm only when there is actual content to lose.
          if (i < arr.length && String(arr[i]).trim() && cfg.removeConfirm &&
              !window.confirm(cfg.removeConfirm)) return;
          arr.splice(i, 1);
          onCommit();
          draw();
        });

        row.appendChild(grip);
        row.appendChild(input);
        row.appendChild(remove);
        list.appendChild(row);
      });

      updateAddState();
      if (cfg.onChange) cfg.onChange();
      sizeAll();
      if (cfg.multiline && typeof requestAnimationFrame === "function") {
        requestAnimationFrame(sizeAll);
      }
    }

    var add = el("button", "entry-add", { type: "button" });
    add.textContent = cfg.addLabel;
    add.addEventListener("click", function () {
      cfg.getArray().push("");
      onCommit();
      draw();
      var inputs = list.querySelectorAll(inputSel);
      if (inputs.length) inputs[inputs.length - 1].focus();
    });

    draw();
    field.appendChild(list);
    field.appendChild(add);

    entryLists[cfg.listId] = {
      group: cfg.group, getArray: cfg.getArray, canReceive: canReceive, redraw: draw,
    };
    return field;
  }


  // ---- Growable list of pool selects --------------------------------------
  /* A list of selects out of one fixed pool, with an add button and a remove
     button per row. The gap this fills: poolSelect() covers a FIXED number of
     slots (MC40's three marauders, MC27's three Osborn Tech cells) and
     stringList() covers free text; neither covers "as many rows as you bought,
     each one a card off a printed list".

     No drag handle, unlike stringList. There the order can be part of the entry
     — MC27 says so explicitly, because its position is a reputation tier. Here
     a list of purchases has no order to get wrong, so offering to reorder it
     would suggest a meaning it does not have.

     Uniqueness is NOT this widget's business, not even inside one list. The
     caller tags the selects through `attrs` and hands them all to syncUnique()
     in one pass, which is the only way a rule spanning SEVERAL lists — MC16's
     "one copy of each Market card for the players as a group" — can be
     expressed at all. Keeping it out here also keeps the widget honest about
     imports: a repeat that arrives from a share link stays visible until
     normalize() has had its say.

     An empty row is left standing rather than removed on blur, the way
     stringList removes an emptied text field: a <select> put back to its
     placeholder has no blur worth the name, and a row silently vanishing under
     the pointer is worse than one that waits for its own × button.

     `suffix(i)` may return one node to sit BEHIND the select, between it and
     the remove button — the annotation a row carries about the card it holds,
     such as its price. It is built once per row and not rebuilt when the
     selection changes, so whatever it shows is the caller's to repaint from
     onChange, the same way the caller repaints uniqueness. Returning nothing
     leaves the row two columns wide, which is what a list without annotations
     wants.

     cfg: { listId, getArray, options, placeholder, addLabel, removeLabel,
            removeConfirm?, label?, selectLabel?(i), attrs?(i), suffix?(i),
            onChange? } */
  function poolList(cfg) {
    var field = el("div", "field");
    if (cfg.label) {
      var label = el("label");
      label.textContent = cfg.label;
      field.appendChild(label);
    }

    var list = el("div", "entry-list", { "data-list-id": cfg.listId });

    /* Nothing to add while a row is still empty — the stringList rule — and
       nothing to add once every card in the pool is on this list, which is the
       point at which another row could only repeat one. */
    function updateAddState() {
      var arr = cfg.getArray();
      var hasEmpty = arr.some(function (v) { return !String(v || "").trim(); });
      add.disabled = hasEmpty || arr.length >= cfg.options.length;
    }

    function draw() {
      list.innerHTML = "";
      cfg.getArray().forEach(function (val, i) {
        var note = cfg.suffix ? cfg.suffix(i) : null;
        var row = el("div", "entry-row entry-row--pool" + (note ? " has-note" : ""));

        var select = poolSelect({
          value: val,
          options: cfg.options,
          placeholder: cfg.placeholder,
          label: cfg.selectLabel ? cfg.selectLabel(i) : cfg.label,
          onChange: function (next) {
            cfg.getArray()[i] = next;
            updateAddState();
            if (cfg.onChange) cfg.onChange();
            onCommit();
          },
        });
        /* How the caller finds this select again for its own paint pass. */
        if (cfg.attrs) {
          var extra = cfg.attrs(i);
          Object.keys(extra).forEach(function (k) {
            if (extra[k] != null) select.setAttribute(k, extra[k]);
          });
        }

        var remove = el("button", "entry-remove",
          { type: "button", "aria-label": cfg.removeLabel, title: cfg.removeLabel });
        remove.textContent = "×";
        remove.addEventListener("click", function () {
          var arr = cfg.getArray();
          // Confirm only when there is actually a card to lose.
          if (i < arr.length && String(arr[i] || "").trim() && cfg.removeConfirm &&
              !window.confirm(cfg.removeConfirm)) return;
          arr.splice(i, 1);
          onCommit();
          draw();
        });

        row.appendChild(select);
        if (note) row.appendChild(note);
        row.appendChild(remove);
        list.appendChild(row);
      });

      updateAddState();
      if (cfg.onChange) cfg.onChange();
    }

    var add = el("button", "entry-add", { type: "button" });
    add.textContent = cfg.addLabel;
    add.addEventListener("click", function () {
      cfg.getArray().push("");
      onCommit();
      draw();
      var sels = list.querySelectorAll("select");
      if (sels.length) sels[sels.length - 1].focus();
    });

    draw();
    field.appendChild(list);
    field.appendChild(add);
    /* Deliberately not registered in `entryLists`: that registry exists for
       drag&drop, and these rows do not drag. */
    return field;
  }

  // ---- Clipboard ----------------------------------------------------------
  /* Text onto the clipboard; false if it did not get there. Reporting rather
     than reacting, because the two callers say different things afterwards —
     the share link and a deck id are not the same news — and both want to
     offer what failed for copying by hand. A missing `navigator.clipboard`
     (an old browser, a context the browser does not consider secure) is not
     an error either, it is the same answer: no. */
  function copyText(text) {
    try {
      return global.navigator.clipboard.writeText(String(text)).then(
        function () { return true; },
        function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  // ---- Value coercion (shared with the campaign modules' normalize) --------
  /* Normalise a value into a clean array of non-empty strings.
     opts.split: split a legacy string on newlines (else wrap it as one entry).
     opts.trim: trim each entry (for short names; off for free-text entries). */
  function coerceStringList(v, opts) {
    opts = opts || {};
    var arr = [];
    if (Array.isArray(v)) arr = v.slice();
    else if (typeof v === "string") arr = opts.split ? v.split(/\r?\n/) : [v];
    return arr
      /* Drop holes before stringifying: String(null) is "null", which would
         survive the emptiness filter below and show up as a visible entry. */
      .filter(function (x) { return x != null; })
      .map(function (x) { return typeof x === "string" ? x : String(x); })
      .map(function (x) { return opts.trim ? x.trim() : x; })
      .filter(function (x) { return x.trim().length > 0; });
  }

  /* Tolerant boolean: hand-edited JSON and older exports may carry 1 or
     "true" where a checkbox is meant. Always a real boolean on the way out. */
  function coerceBool(v) {
    return v === true || v === 1 || v === "true";
  }

  /* A MarvelCDB deck id, or "" for none. Whatever arrives — a bare id, a
     pasted address, a number out of a hand-edited export — is reduced to the
     id inside it, and anything that is not one becomes "". What the sheet
     stores can therefore only ever build a link to marvelcdb.com: an imported
     file or a shared link cannot smuggle in a pointer to somewhere else.
     The 4 KB cap is for the regexes' sake, not the id's — twelve digits are
     the most that can survive this anyway. */
  function coerceDeck(v) {
    var ref = global.MCDB ? global.MCDB.parseRef(coerceText(v, 4096)) : null;
    return ref || "";
  }

  /* Free text, cleaned: control characters out (they are invisible and break
     the print view), optionally length-capped, trimmed. */
  function coerceText(v, maxLength) {
    var s = typeof v === "string" ? v : (v == null ? "" : String(v));
    s = s.replace(/[\u0000-\u001F\u007F-\u009F]/g, "").trim();
    return maxLength ? s.slice(0, maxLength) : s;
  }

  global.W = {
    el: el,
    splitStrike: splitStrike,
    autoGrow: autoGrow,
    checkbox: checkbox,
    numberField: numberField,
    clampNumber: clampNumber,
    textField: textField,
    dataList: dataList,
    identityField: identityField,
    poolSelect: poolSelect,
    syncUnique: syncUnique,
    iconButton: iconButton,
    pickRandom: pickRandom,
    confirmDialog: confirmDialog,
    progressRow: progressRow,
    stringList: stringList,
    poolList: poolList,
    forgetLists: forgetLists,
    coerceStringList: coerceStringList,
    coerceBool: coerceBool,
    coerceText: coerceText,
    coerceDeck: coerceDeck,
    copyText: copyText,
    /* core.js installs the persistence hook here once, so widgets stay
       independent of how (or whether) anything is stored. */
    setCommitHandler: function (fn) { onCommit = fn || function () {}; },
  };
})(window);
