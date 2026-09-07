<?php
/* Copy this file to api/config.php and fill it in. config.php is gitignored:
   it holds the pepper, and a pepper in the repository is not a pepper.

   Everything the backend needs is here; there is no environment-variable path
   and no second place to look. On shared hosting that is the difference between
   a deployment that works and one that needs SSH. */

return [
    /* Where the SQLite file lives.

       PUT IT OUTSIDE THE DOCUMENT ROOT. The default below assumes the app is
       served from ~/www and keeps the data one level above it, where no URL can
       reach it. api/.htaccess also refuses to serve *.sqlite as a second line of
       defence, but that only helps on Apache and only if .htaccess is honoured
       -- the directory is the real protection.

       The directory must exist and be writable by PHP. SQLite also writes
       -wal and -shm files beside it, so a read-only directory fails in a way
       that looks like a corrupt database. */
    'db' => dirname(__DIR__, 2) . '/mcclog-data/mcclog.sqlite',

    /* The one address the app is served from, scheme and host, no trailing
       slash. Two jobs:

         * Every state-changing request must carry a matching Origin header.
           With SameSite=Lax on the session cookie that is the whole CSRF
           defence, and it is enough for a JSON API.
         * Password-reset links are built from it. A configurable base rather
           than $_SERVER['HTTP_HOST'] on purpose: the host header is attacker
           controlled, and a reset link is exactly the thing not to build out of
           it. */
    'origin' => 'https://logbuch.example.de',

    /* Session cookies are named "__Host-mcclog", and browsers only accept that
       prefix over HTTPS. Set this to false ONLY for a local http:// test, where
       the name falls back to "mcclog" as well. Never in production: it drops
       the Secure flag along with the prefix. */
    'cookie_secure' => true,

    /* 32+ random bytes, e.g. `php -r "echo bin2hex(random_bytes(32));"`.
       Used to key the hash of a caller's address for rate limiting, so the
       throttle table cannot be turned back into a list of who visited. Changing
       it is harmless: it only resets the counters. */
    'pepper' => 'CHANGE-ME',

    /* Sender of the password-reset mail. mail_from must be a mailbox the host
       is allowed to send as, or the mail is silently dropped or filed as spam
       -- on most German shared hosting that means an address on the same
       domain. */
    'mail_from' => 'noreply@example.de',
    'mail_name' => 'Marvel Champions Kampagnen-Logbuch',

    /* Optional: a callable(string $to, string $subject, string $body): bool to
       send through something other than PHP's mail(). Left null, lib/mail.php
       uses mail(), which is what shared hosting provides and what needs no
       dependency. See docs/BETRIEB.md before reaching for this. */
    'mailer' => null,

    /* Limits. They exist so one account cannot fill the disk, and they are
       generous by two orders of magnitude for the thing being stored: the
       largest realistic sheet is a few kilobytes. A sheet over the cap is
       REFUSED rather than truncated -- half a sheet is worse than none. */
    'max_sheet_bytes' => 262144,   // 256 KiB per sheet
    'max_sheets'      => 200,      // per account

    /* How long a session lives without being used. Renewed on every request, so
       an account in weekly use never has to log in again. */
    'session_days' => 90,

    /* How long a password-reset link is good for. Short on purpose: it is a
       bearer token sitting in a mailbox. */
    'reset_minutes' => 60,

    /* Set this to any random string to switch api/selftest.php on, load
       api/selftest.php?t=<that string> once after deploying, then DELETE THE
       LINE again. Empty or absent means the selftest answers 404, which is what
       it should do the rest of the time. */
    'selftest_token' => '',
];
