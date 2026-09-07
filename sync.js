/* The account layer: signing in, and keeping this browser's sheets and the
   server's copy of them in step.

   Three things run through the whole file and explain most of its shape.

   ONE. The local store stays the truth. Every sheet is written to localStorage
   first and uploaded afterwards, never the other way round, and every network
   failure here is silent to the sheet: a save that could not be uploaded is
   still a save. That is what keeps the app working offline, from file:// and
   with no account at all — which is what it was before this file existed and
   has to remain.

   TWO. Nothing is merged. Which of two copies of a sheet is current is decided
   by `updatedAt`, exactly the rule importBundle() has always used for a file
   with several sheets in it. A field-level merge sounds better and is not: two
   people editing the same campaign are sitting at the same table, so the
   sheets differ by seconds, and a merge would silently invent a third state
   that neither of them entered.

   THREE. This file is optional. If no backend answers — a static mirror, a
   copy on a disk, the network being out at boot — it hides its own menu
   section and never speaks again. core.js knows it only through window.APP and
   one optional window.SYNC, so nothing in the app depends on it being here.

   Plain script, `var`, no module: same reasons as the rest of the project. */
(function () {
  "use strict";

  var APP = window.APP;
  if (!APP) return;                       // core.js did not load; nothing to do

  /* Server error codes to dictionary keys. The server answers in one language
     (its own messages are for a developer reading a network tab); the app is
     bilingual, so the CODE is the contract and the sentence is ours.

     Anything not in here falls back to errUnknown, which is deliberately vague
     rather than showing the server's English: a sentence in the wrong language
     reads as a leaked internal, and this way a new code on the server degrades
     to "something went wrong" instead of to gibberish. */
  var ERRORS = {
    bad_credentials: "errBadCredentials",
    bad_username: "errBadUsername",
    bad_email: "errBadEmail",
    bad_password: "errBadPassword",
    username_taken: "errUsernameTaken",
    email_taken: "errEmailTaken",
    bad_token: "errBadToken",
    rate_limited: "errRateLimited",
    too_many_sheets: "errTooManySheets",
    sheet_too_large: "errSheetTooLarge",
    not_logged_in: "errNotLoggedIn",
    offline: "errOffline",
  };

  var user = null;          // { username, email, createdAt } or null
  var available = false;    // did a backend answer at all?
  /* id -> the updatedAt we last got the server to accept. Purely an
     optimisation: without it every change would re-upload every sheet, and the
     server would answer "stale" to most of them. Memory only — a reload starts
     from a full sync anyway. */
  var uploaded = {};
  var syncing = false;
  var lastSync = null;

  function tr() { return APP.t(); }
  function $(id) { return document.getElementById(id); }

  // ---- Transport -----------------------------------------------------------
  function ApiError(code, status) {
    this.code = code;
    this.status = status;
  }

  /* One request. Throws ApiError for anything that is not a success, including
     "the network did not answer", which arrives as the synthetic code
     "offline" so callers have exactly one thing to catch. */
  async function api(method, path, body) {
    var opts = { method: method, credentials: "same-origin", headers: {} };
    if (body !== undefined) {
      opts.headers["Content-Type"] = "application/json";
      opts.body = typeof body === "string" ? body : JSON.stringify(body);
    }
    var res;
    try {
      res = await fetch(APP.apiBase + path, opts);
    } catch (e) {
      throw new ApiError("offline", 0);
    }
    if (res.status === 204) return null;
    var data = null;
    try { data = await res.json(); } catch (e) { /* empty or not JSON */ }
    if (!res.ok) throw new ApiError((data && data.error) || "offline", res.status);
    return data;
  }

  function errorText(e) {
    var key = (e && e.code && ERRORS[e.code]) || "errUnknown";
    return tr()[key];
  }

  // ---- Sync ----------------------------------------------------------------
  /* Upload one sheet. Returns true if the server took it.

     A "stale" answer is a success, not a failure: it means the server already
     holds a copy at least as new, which is precisely what we wanted to be true.
     Recording it in `uploaded` stops us asking again every time anything else
     changes. */
  async function push(id) {
    var log = APP.get(id);
    if (!log) return false;
    var stamp = log.updatedAt || "";
    if (uploaded[id] === stamp) return false;
    try {
      await api("PUT", "logs/" + encodeURIComponent(id), log);
      uploaded[id] = stamp;
      return true;
    } catch (e) {
      /* A sheet the server refuses — too large, or one of the very old ones
         with no updatedAt at all — must not stall the sheets behind it, and
         must not be retried on every keystroke either. Marking it as uploaded
         is a lie in the small that buys the truth in the large: the sync stops
         hammering, and the sheet is still safe in localStorage, which is the
         copy that matters. A reload retries it.

         "offline" is the exception: that one is worth retrying, so it is left
         unmarked. */
      if (e.code !== "offline") uploaded[id] = stamp;
      return false;
    }
  }

  /* Sheets deleted on this device. Sent BEFORE anything is pulled: the walk in
     syncAll() reads the server's index, and a sheet still standing there would
     be fetched straight back — which is exactly the resurrection the tombstones
     exist to prevent.

     A tombstone is cleared only once the server has actually accepted the
     deletion. Offline, it stays and is tried again next time; that is the
     difference between "deleted" and "we said delete into the void". */
  async function pushDeletions() {
    var tombs = APP.deleted();
    var ids = Object.keys(tombs);
    for (var i = 0; i < ids.length; i++) {
      try {
        await api("DELETE", "logs/" + encodeURIComponent(ids[i]));
        APP.forgot(ids[i]);
        delete uploaded[ids[i]];
      } catch (e) {
        /* Not logged in any more: stop, rather than walking the whole list
           collecting the same 401. Anything else — including a server that
           never had the sheet — leaves the tombstone for the next attempt. */
        if (e.code === "not_logged_in") return false;
      }
    }
    return true;
  }

  async function pull(id) {
    var log = await api("GET", "logs/" + encodeURIComponent(id));
    if (!log) return false;
    /* adopt() applies the same last-writer rule again on this side. It looks
       redundant against the comparison that got us here and is not: the sheet
       may have been edited locally while this request was in flight. */
    var took = APP.adopt(log);
    if (took) uploaded[id] = log.updatedAt || "";
    return took;
  }

  /* Reconcile the whole store against the server. Runs at boot when a session
     is already live, after every login, and from the "Jetzt abgleichen" button.

     Deliberately NOT run on a timer. A campaign log is edited by people sitting
     at a table for three hours and then not touched for a fortnight; polling
     would spend a request a minute to discover nothing, and the moments that
     actually matter — opening the app, and saving — are both covered. */
  async function syncAll() {
    if (!user) return false;
    /* Already running — from the boot sync, say, while somebody presses the
       button. Reported as success rather than as a failure: a sync IS
       happening, and telling them the server is unreachable would be a lie
       about the one thing they asked. */
    if (syncing) return true;
    syncing = true;
    paintAccount();
    var pulled = 0, dropped = 0, failed = false;
    try {
      await pushDeletions();
      var remote = await api("GET", "logs");
      var rows = (remote && remote.logs) || [];

      /* The local side as a map, emptied as the server's rows are matched off
         it. Whatever is left at the end is a sheet the server has never seen. */
      var local = {};
      APP.index().forEach(function (l) { local[l.id] = l; });

      var toPush = [];
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        var l = local[r.id];
        delete local[r.id];

        if (r.deletedAt) {
          /* Deleted on another device. It goes here too — unless this device
             has touched it SINCE the deletion, which means somebody brought it
             back deliberately (an import, an old share link) and that is an
             edit like any other, so it is pushed rather than obeyed. */
          if (l && (l.updatedAt || "") <= r.deletedAt) {
            if (APP.drop(r.id)) dropped++;
          } else if (l) {
            toPush.push(r.id);
          }
          continue;
        }
        if (!l || r.updatedAt > (l.updatedAt || "")) {
          try { if (await pull(r.id)) pulled++; } catch (e) { failed = true; }
        } else if (r.updatedAt < (l.updatedAt || "")) {
          toPush.push(r.id);
        } else {
          uploaded[r.id] = l.updatedAt || "";
        }
      }
      Object.keys(local).forEach(function (id) { toPush.push(id); });

      for (var k = 0; k < toPush.length; k++) await push(toPush[k]);

      lastSync = new Date();
    } catch (e) {
      failed = true;
      if (e.code === "not_logged_in") {
        /* The session expired or was ended elsewhere. Said out loud rather than
           retried in silence, because from here on nothing is being backed up
           and the user is the only one who can fix that. */
        user = null;
      }
    }
    syncing = false;
    /* One repaint for the whole batch — see APP.commit(). */
    if (pulled || dropped) APP.commit();
    paintAccount();
    return !failed;
  }

  /* Every local write comes through here. Debounced well past the 350 ms the
     store itself uses: typing a hero's name is a dozen saves, and each one
     would otherwise be a request. Two seconds of silence is a pause in typing. */
  var pushTimer = null;
  function schedulePush() {
    if (!user || APP.inViewMode()) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(async function () {
      /* Deletions first, and for the same reason as in syncAll(): pressing
         "delete" is a change like any other, and this is the path it arrives
         on. Without it a deletion would sit unsent until the next full sync. */
      await pushDeletions();
      var list = APP.index();
      for (var i = 0; i < list.length; i++) await push(list[i].id);
      paintAccount();
    }, 2000);
  }

  /* The share link for a sheet, or null when there is nothing to hand out.

     Null rather than an error on every failure path — not logged in, offline,
     the server refusing the upload — because core.js reads null as "use the
     self-contained #log= link instead". A share that quietly falls back to the
     form that always works is better than one that reports a problem the person
     sharing cannot do anything about mid-game. */
  async function shareUrl(log) {
    if (!user || !log || APP.inViewMode()) return null;
    try {
      /* Uploaded first, unconditionally: a share id pointing at a sheet the
         server does not have yet would be a dead link handed out with
         confidence. uploaded[] makes the usual case a no-op. */
      await api("PUT", "logs/" + encodeURIComponent(log.id), log);
      uploaded[log.id] = log.updatedAt || "";
      var got = await api("POST", "logs/" + encodeURIComponent(log.id) + "/share");
      return (got && got.url) || null;
    } catch (e) {
      return null;
    }
  }

  // ---- Dialog --------------------------------------------------------------
  var PANES = ["account-login", "account-register", "account-forgot",
               "account-reset", "account-in"];

  function showPane(id) {
    PANES.forEach(function (p) { $(p).hidden = p !== id; });
    message("");
    /* The first field of the pane that just appeared. Without this the focus
       stays on whatever opened the dialog, and a keyboard user has to tab past
       the whole panel to reach the form they asked for. */
    var first = $(id).querySelector("input");
    if (first) first.focus();
  }

  function message(text, kind) {
    var node = $("account-message");
    node.textContent = text || "";
    node.hidden = !text;
    node.className = "account-message" + (kind ? " is-" + kind : "");
  }

  /* The menu row and everything inside the dialog that depends on who is logged
     in. One function, called after every state change, so there is no path on
     which the row says one thing and the dialog another. */
  function paintAccount() {
    if (!available) return;
    var btn = $("btn-account");
    btn.textContent = user ? user.username : tr().accountSignIn;

    if (!user) return;
    $("account-who").textContent = user.username + " · " + user.email;
    var status;
    if (syncing) status = tr().accountSyncing;
    else if (lastSync) {
      status = tr().accountSyncedAt.replace("%s",
        lastSync.toLocaleTimeString(tr().htmlLang, { hour: "2-digit", minute: "2-digit" }));
    } else status = tr().accountSyncNever;
    $("account-sync").textContent = status;
  }

  function openDialog() {
    if (!available) return;
    showPane(user ? "account-in" : "account-login");
    paintAccount();
    $("account-dialog").showModal();
  }

  /* Wrap a submit handler so the pane cannot be submitted twice and every
     failure lands in the same place. Every form in this dialog goes through it;
     none of them handles its own errors. */
  function onSubmit(formId, handler) {
    $(formId).addEventListener("submit", async function (e) {
      e.preventDefault();
      var buttons = $(formId).querySelectorAll("button");
      var i;
      for (i = 0; i < buttons.length; i++) buttons[i].disabled = true;
      message(tr().accountWorking);
      try {
        await handler();
      } catch (err) {
        message(errorText(err), "error");
      }
      for (i = 0; i < buttons.length; i++) buttons[i].disabled = false;
    });
  }

  async function afterSignIn(got) {
    user = got.user;
    uploaded = {};
    showPane("account-in");
    paintAccount();
    message(tr().accountSyncing);
    await syncAll();
    message(tr().accountSyncDone, "ok");
  }

  function bindDialog() {
    $("btn-account-close").addEventListener("click", function () {
      $("account-dialog").close();
    });
    $("btn-to-register").addEventListener("click", function () { showPane("account-register"); });
    $("btn-to-login").addEventListener("click", function () { showPane("account-login"); });
    $("btn-to-forgot").addEventListener("click", function () { showPane("account-forgot"); });
    $("btn-forgot-back").addEventListener("click", function () { showPane("account-login"); });

    onSubmit("account-login", async function () {
      await afterSignIn(await api("POST", "auth/login", {
        login: $("login-name").value,
        password: $("login-password").value,
      }));
      $("login-password").value = "";
    });

    onSubmit("account-register", async function () {
      await afterSignIn(await api("POST", "auth/register", {
        username: $("reg-name").value,
        email: $("reg-email").value,
        password: $("reg-password").value,
      }));
      $("reg-password").value = "";
    });

    onSubmit("account-forgot", async function () {
      await api("POST", "auth/forgot", { email: $("forgot-email").value });
      /* The server answers the same whether or not that address has an account,
         and so does this: telling somebody "no such address" would turn the
         form into a way of asking who has an account here. */
      showPane("account-login");
      message(tr().accountForgotSent, "ok");
    });

    onSubmit("account-reset", async function () {
      await api("POST", "auth/reset", {
        token: $("account-reset").dataset.token || "",
        next: $("reset-password").value,
      });
      $("reset-password").value = "";
      /* The reset logged us in server-side; ask who that is rather than
         assuming, so the panel cannot claim a session that does not exist. */
      var me = await api("GET", "auth/me");
      await afterSignIn(me);
      message(tr().accountResetDone, "ok");
    });

    onSubmit("account-change", async function () {
      await api("POST", "auth/password", {
        current: $("change-current").value,
        next: $("change-next").value,
      });
      $("change-current").value = "";
      $("change-next").value = "";
      message(tr().accountChangeDone, "ok");
    });

    $("btn-sync-now").addEventListener("click", async function () {
      message(tr().accountSyncing);
      var ok = await syncAll();
      message(ok ? tr().accountSyncDone : tr().errOffline, ok ? "ok" : "error");
    });

    $("btn-logout").addEventListener("click", async function () {
      try { await api("POST", "auth/logout"); } catch (e) { /* leaving anyway */ }
      user = null;
      uploaded = {};
      lastSync = null;
      /* The sheets stay. Logging out is not deleting anything, and a browser
         that emptied its own store on logout would be a very unpleasant
         surprise for somebody who only wanted to hand the laptop over. */
      paintAccount();
      showPane("account-login");
      message(tr().accountLoggedOut, "ok");
    });

    $("btn-delete-account").addEventListener("click", async function () {
      var pw = window.prompt(tr().accountDeletePrompt, "");
      if (!pw) return;
      try {
        await api("DELETE", "auth/account", { password: pw });
      } catch (e) {
        message(errorText(e), "error");
        return;
      }
      user = null;
      uploaded = {};
      lastSync = null;
      paintAccount();
      showPane("account-login");
      /* Said explicitly, because the sheets are all still on screen and the
         obvious reading of that is that the deletion did not work. */
      message(tr().accountDeleteDone, "ok");
    });
  }

  // ---- Boot ----------------------------------------------------------------
  /* A reset token arrives in the fragment, like "#log=" and "#migrate=" before
     it — see the comment in api/index.php for why a fragment and not a query
     string. Read before anything else, and stripped from the address
     immediately: a password-reset token has no business surviving in the
     history or in a link somebody copies out of the bar. */
  function resetTokenFromUrl() {
    var m = location.hash.match(/(?:^#|[#&])reset=([^&]+)/);
    if (!m) return null;
    history.replaceState(null, "", location.pathname + location.search);
    return decodeURIComponent(m[1]);
  }

  async function boot() {
    var token = resetTokenFromUrl();

    /* One question decides whether any of this exists: does a backend answer?
       401 counts as yes — it is the backend saying "not logged in", which is a
       perfectly good answer. Anything else (no network, a 404 from a static
       host, HTML where JSON should be) counts as no, and the account section
       stays hidden. */
    try {
      var me = await api("GET", "auth/me");
      user = me.user;
      available = true;
    } catch (e) {
      available = e.code !== "offline";
      user = null;
    }

    /* Never in view mode: reading somebody else's shared sheet is not the
       moment to be offered a login, and the page has already thrown away the
       reader's own sheets from memory, so a sync here would be reconciling
       against nothing. */
    if (!available || APP.inViewMode()) return;

    $("menu-account-heading").hidden = false;
    $("menu-account-sep").hidden = false;
    $("btn-account").hidden = false;
    bindDialog();
    paintAccount();
    APP.onChange(schedulePush);

    if (token) {
      $("account-reset").dataset.token = token;
      showPane("account-reset");
      $("account-dialog").showModal();
      return;
    }
    if (user) await syncAll();
  }

  /* The one thing core.js calls into. Assigned before boot() runs, so the menu
     row's handler is safe even on the first frame. */
  window.SYNC = { openDialog: openDialog, shareUrl: shareUrl };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
