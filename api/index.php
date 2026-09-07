<?php
/* Front controller. Every /api/... request lands here (see api/.htaccess).

   The whole API is in this one file's routing table on purpose: there are
   fourteen endpoints and they fit on two screens, so a reader can see the
   entire surface at once instead of guessing which of a dozen files answers a
   path. The work behind each one lives in lib/. */

declare(strict_types=1);

require __DIR__ . '/lib/http.php';

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    /* The single most likely first-deployment mistake, so it gets a sentence
       rather than a 500 with nothing in it. */
    fail(500, 'no_config', 'api/config.php is missing. Copy api/config.sample.php and fill it in.');
}
$config = require $configFile;

require __DIR__ . '/lib/db.php';
require __DIR__ . '/lib/auth.php';
require __DIR__ . '/lib/rate.php';
require __DIR__ . '/lib/mail.php';
require __DIR__ . '/lib/sheets.php';

/* Errors go to the log, never to the response: a PHP notice printed into a JSON
   body both breaks the parse on the client and tells a stranger the paths on
   this machine. */
ini_set('display_errors', '0');

require_same_origin($config);

$pdo = db($config);
db_sweep($pdo);

/* The path after /api/, split. Derived from SCRIPT_NAME's directory rather than
   from a hard-coded prefix, so the app also works when it is installed in a
   subdirectory -- which is exactly how it is tested before it gets its own
   domain. */
$path = (string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$base = rtrim(str_replace('\\', '/', dirname((string) ($_SERVER['SCRIPT_NAME'] ?? ''))), '/');
if ($base !== '' && str_starts_with($path, $base)) {
    $path = substr($path, strlen($base));
}
$parts = array_values(array_filter(explode('/', trim($path, '/')), fn($p) => $p !== ''));
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

/* Matches the route table below: "auth/login" against ['auth','login']. */
$route = implode('/', $parts);

// ---------------------------------------------------------------- accounts

if ($route === 'auth/register' && $method === 'POST') {
    require_rate($pdo, $config, 'register', 5, 3600);
    $body = read_json();
    $username = field($body, 'username');
    $email = field($body, 'email');
    $password = (string) ($body['password'] ?? '');

    if (!valid_username($username)) {
        fail(422, 'bad_username', 'Username must be 3-32 letters, digits, dot, dash or underscore, and contain no "@".');
    }
    if (!valid_email($email)) {
        fail(422, 'bad_email', 'That is not a usable e-mail address.');
    }
    if (!valid_password($password)) {
        fail(422, 'bad_password', 'Password must be between 12 and 72 bytes.');
    }

    /* Both collisions are reported by name.

       That does leak whether an address has an account here -- ask about an
       address, get a different answer depending. The alternative (always
       answering "check your mail" and sending a "someone tried to register with
       your address" notice instead) is the correct thing for a service with
       something to lose, and it is documented in docs/BETRIEB.md as the change
       to make if this ever stops being a hobby log for a board game. What is
       NOT acceptable is leaking it while pretending not to, so it says so
       plainly here. */
    $stmt = $pdo->prepare('SELECT 1 FROM users WHERE username_fold = ?');
    $stmt->execute([fold($username)]);
    if ($stmt->fetchColumn()) {
        fail(409, 'username_taken', 'That username is taken.');
    }
    $stmt = $pdo->prepare('SELECT 1 FROM users WHERE email_fold = ?');
    $stmt->execute([fold($email)]);
    if ($stmt->fetchColumn()) {
        fail(409, 'email_taken', 'That address already has an account.');
    }

    $now = now_iso();
    $pdo->prepare('INSERT INTO users (username, username_fold, email, email_fold, pw_hash, created_at, pw_changed_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?)')
        ->execute([$username, fold($username), $email, fold($email), hash_password($password), $now, $now]);

    $id = (int) $pdo->lastInsertId();
    start_session($pdo, $config, $id);
    $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?');
    $stmt->execute([$id]);
    send(201, ['user' => public_user($stmt->fetch())]);
}

if ($route === 'auth/login' && $method === 'POST') {
    require_rate($pdo, $config, 'login', 10, 900);
    $body = read_json();
    $login = field($body, 'login');
    $password = (string) ($body['password'] ?? '');

    $user = $login === '' ? null : find_login($pdo, $login);
    /* Verify even when there is no account, against a hash that cannot match.
       Otherwise an unknown name answers measurably faster than a known one with
       a wrong password, and the login form becomes a way to enumerate accounts
       by stopwatch. */
    $hash = $user['pw_hash'] ?? '$2y$12$0000000000000000000000000000000000000000000000000000u';
    $ok = password_verify($password, $hash);

    if (!$user || !$ok) {
        fail(401, 'bad_credentials', 'Wrong username or password.');
    }

    /* Cost factors go up over the years; a login is the only moment the plain
       password is in hand, so it is the only moment the stored hash can be
       brought forward. */
    $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
    if (password_needs_rehash($user['pw_hash'], $algo)) {
        $pdo->prepare('UPDATE users SET pw_hash = ? WHERE id = ?')
            ->execute([hash_password($password), $user['id']]);
    }

    rate_clear($pdo, $config, 'login');
    start_session($pdo, $config, (int) $user['id']);
    send(200, ['user' => public_user($user)]);
}

if ($route === 'auth/logout' && $method === 'POST') {
    end_session($pdo, $config);
    send_empty();
}

if ($route === 'auth/me' && $method === 'GET') {
    $user = current_user($pdo, $config);
    if ($user === null) {
        fail(401, 'not_logged_in', 'No session.');
    }
    send(200, ['user' => public_user($user)]);
}

if ($route === 'auth/password' && $method === 'POST') {
    $user = require_user($pdo, $config);
    $body = read_json();
    $current = (string) ($body['current'] ?? '');
    $next = (string) ($body['next'] ?? '');

    if (!password_verify($current, $user['pw_hash'])) {
        fail(403, 'bad_credentials', 'The current password is wrong.');
    }
    if (!valid_password($next)) {
        fail(422, 'bad_password', 'Password must be between 12 and 72 bytes.');
    }

    $now = now_iso();
    $pdo->prepare('UPDATE users SET pw_hash = ?, pw_changed_at = ? WHERE id = ?')
        ->execute([hash_password($next), $now, $user['id']]);
    /* Every other session dies with the old password -- see current_user().
       This one is replaced so the device doing the change stays logged in;
       anything else would look like the change had failed. */
    start_session($pdo, $config, (int) $user['id']);
    send_empty();
}

if ($route === 'auth/forgot' && $method === 'POST') {
    require_rate($pdo, $config, 'forgot', 5, 3600);
    $email = field(read_json(), 'email');

    /* 204 whatever happens, and no hint in the timing worth chasing. Unlike
       registration above, there is no reason to leak here: the caller learns
       nothing they did not already type. */
    if (valid_email($email)) {
        $stmt = $pdo->prepare('SELECT * FROM users WHERE email_fold = ?');
        $stmt->execute([fold($email)]);
        $user = $stmt->fetch();
        if ($user) {
            $minutes = (int) $config['reset_minutes'];
            $token = random_token(32);
            $pdo->prepare('INSERT INTO resets (token_hash, user_id, created_at, expires_at, used_at)
                           VALUES (?, ?, ?, ?, NULL)')
                ->execute([token_hash($token), $user['id'], now_iso(), iso_in($minutes * 60)]);
            /* Built from the configured origin, never from the Host header:
               a reset link is the one thing an attacker-controlled header must
               not be allowed to point somewhere else.

               The token rides in the FRAGMENT, like "#log=" and "#migrate="
               before it, and for a sharper reason than either: a fragment is
               never sent to a server and never lands in a Referer. A reset
               token in the query string would sit in the access log of every
               host the page later links out to. */
            $link = rtrim((string) $config['origin'], '/') . '/#reset=' . $token;
            send_reset_mail($config, $user['email'], $user['username'], $link, $minutes);
        }
    }
    send_empty();
}

if ($route === 'auth/reset' && $method === 'POST') {
    require_rate($pdo, $config, 'reset', 10, 900);
    $body = read_json();
    $token = field($body, 'token');
    $password = (string) ($body['next'] ?? '');

    if (!valid_password($password)) {
        fail(422, 'bad_password', 'Password must be between 12 and 72 bytes.');
    }

    $stmt = $pdo->prepare('SELECT * FROM resets WHERE token_hash = ?');
    $stmt->execute([token_hash($token)]);
    $reset = $stmt->fetch();
    if (!$reset || $reset['used_at'] !== null || $reset['expires_at'] < now_iso()) {
        fail(403, 'bad_token', 'This reset link is invalid, used or expired.');
    }

    $now = now_iso();
    $pdo->beginTransaction();
    $pdo->prepare('UPDATE users SET pw_hash = ?, pw_changed_at = ? WHERE id = ?')
        ->execute([hash_password($password), $now, $reset['user_id']]);
    $pdo->prepare('UPDATE resets SET used_at = ? WHERE token_hash = ?')->execute([$now, $reset['token_hash']]);
    /* Every other outstanding reset for this account dies too. Two mails in the
       inbox, one used: the other must not still be a key. */
    $pdo->prepare('DELETE FROM resets WHERE user_id = ? AND used_at IS NULL')->execute([$reset['user_id']]);
    $pdo->commit();

    /* Sessions are already dead by pw_changed_at, so this is a fresh one for
       the browser that followed the link -- landing logged in is the point of
       clicking it. */
    start_session($pdo, $config, (int) $reset['user_id']);
    send_empty();
}

if ($route === 'auth/account' && $method === 'DELETE') {
    $user = require_user($pdo, $config);
    $password = (string) (read_json()['password'] ?? '');
    if (!password_verify($password, $user['pw_hash'])) {
        fail(403, 'bad_credentials', 'The password is wrong.');
    }
    /* Really gone: sheets, sessions, share links and resets all hang off the
       user row with ON DELETE CASCADE (and PRAGMA foreign_keys is on -- see
       db.php, without which this line would leave all of it behind).

       No tombstone and no grace period. The sheets live in the browser as well,
       so deleting the account is not deleting the campaign -- which is what
       makes an immediate, complete deletion the right default here rather than
       a scary one. */
    $pdo->prepare('DELETE FROM users WHERE id = ?')->execute([$user['id']]);
    end_session($pdo, $config);
    send_empty();
}

// ------------------------------------------------------------------ sheets

if ($route === 'logs' && $method === 'GET') {
    $user = require_user($pdo, $config);
    send(200, ['logs' => sheet_index($pdo, (int) $user['id'])]);
}

if (count($parts) === 2 && $parts[0] === 'logs') {
    $user = require_user($pdo, $config);
    $id = $parts[1];
    if (!valid_sheet_id($id)) {
        fail(400, 'bad_sheet_id', 'Not a usable sheet id.');
    }

    if ($method === 'GET') {
        $row = get_sheet($pdo, (int) $user['id'], $id);
        if (!$row || $row['deleted_at'] !== null || $row['blob'] === null) {
            fail(404, 'no_such_sheet', 'No such sheet.');
        }
        /* The stored text, echoed byte for byte rather than decoded and
           re-encoded. Re-encoding would reorder keys and rewrite numbers, and
           this file's whole promise is that it does not touch the sheet. */
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        echo $row['blob'];
        exit;
    }

    if ($method === 'PUT') {
        $raw = read_body((int) $config['max_sheet_bytes'] + 1024);
        $parsed = json_decode($raw, true);
        if (!is_array($parsed)) {
            fail(400, 'bad_json', 'Request body is not a JSON object.');
        }
        $result = put_sheet($pdo, $config, (int) $user['id'], $id, $raw, $parsed);
        send(200, ['result' => $result]);
    }

    if ($method === 'DELETE') {
        delete_sheet($pdo, (int) $user['id'], $id);
        send_empty();
    }
}

if (count($parts) === 3 && $parts[0] === 'logs' && $parts[2] === 'share') {
    $user = require_user($pdo, $config);
    $id = $parts[1];
    if (!valid_sheet_id($id)) {
        fail(400, 'bad_sheet_id', 'Not a usable sheet id.');
    }

    if ($method === 'POST') {
        $row = get_sheet($pdo, (int) $user['id'], $id);
        /* A sheet has to be on the server before it can be shared. The client
           uploads first and then asks, so reaching this is a bug there rather
           than something a user can do -- but a share id pointing at nothing
           would be a dead link handed out with confidence. */
        if (!$row || $row['deleted_at'] !== null) {
            fail(404, 'no_such_sheet', 'Upload the sheet before sharing it.');
        }
        $share = share_for($pdo, (int) $user['id'], $id);
        send(200, [
            'shareId' => $share,
            'url' => rtrim((string) $config['origin'], '/') . '/s/' . $share,
        ]);
    }

    if ($method === 'DELETE') {
        revoke_share($pdo, (int) $user['id'], $id);
        send_empty();
    }

    if ($method === 'GET') {
        $stmt = $pdo->prepare('SELECT share_id FROM shares WHERE user_id = ? AND log_id = ?');
        $stmt->execute([$user['id'], $id]);
        $share = $stmt->fetchColumn();
        send(200, is_string($share) && $share !== ''
            ? ['shareId' => $share, 'url' => rtrim((string) $config['origin'], '/') . '/s/' . $share]
            : ['shareId' => null, 'url' => null]);
    }
}

// ------------------------------------------------------------------- share

if (count($parts) === 2 && $parts[0] === 'share' && $method === 'GET') {
    /* The only endpoint that answers without a session, so the only one where
       guessing is a strategy. Eight characters out of a 31-symbol alphabet is
       about forty bits, which nobody guesses -- but a throttle costs nothing
       and turns "nobody" into "not even with a script". */
    require_rate($pdo, $config, 'share', 120, 900);
    $shareId = $parts[1];
    if (!valid_share_id($shareId)) {
        fail(404, 'no_such_share', 'No such link.');
    }
    $blob = sheet_by_share($pdo, $shareId);
    if ($blob === null) {
        fail(404, 'no_such_share', 'This link has been revoked, or the sheet was deleted.');
    }
    header('Content-Type: application/json; charset=utf-8');
    /* Not no-store: a shared sheet is read by several people at once on a game
       night, and thirty seconds of freshness is well inside what "live" means
       for a campaign log. */
    header('Cache-Control: public, max-age=30');
    echo $blob;
    exit;
}

fail(404, 'no_such_route', 'No such endpoint.');
