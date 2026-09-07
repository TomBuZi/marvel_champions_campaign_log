<?php
/* Accounts: register, log in, log out, change and reset a password. */

declare(strict_types=1);

/* The "__Host-" prefix is a browser-enforced promise: a cookie carrying it must
   be Secure, must have Path=/ and must have NO Domain, which means no subdomain
   -- not even one an attacker gets hold of -- can write it. That closes session
   fixation without a line of our own code.

   It also means the name has to change for a plain-http test, because a browser
   simply drops a "__Host-" cookie sent without Secure. Two names rather than one
   unprefixed name everywhere: production should not pay for the test setup. */
function cookie_name(array $config): string
{
    return $config['cookie_secure'] ? '__Host-mcclog' : 'mcclog';
}

/* Folded form of a name or address, for uniqueness and for looking up a login.

   mb_strtolower, not strtolower: the latter is byte-wise and leaves "TOM" and
   "tom" equal while leaving "MÜLLER" and "müller" different, so an account name
   with an umlaut could be registered twice. */
function fold(string $s): string
{
    return mb_strtolower(trim($s), 'UTF-8');
}

/* A username is 3..32 characters of letters, digits, dot, dash, underscore.

   The one rule that is load-bearing rather than cosmetic: NO "@". The login
   field takes a username or an address and tells them apart by exactly that
   character, so a username containing one would be a name nobody could use to
   log in -- and worse, one that could shadow somebody else's address. */
function valid_username(string $name): bool
{
    return (bool) preg_match('/^[\p{L}\p{N}._-]{3,32}$/u', $name);
}

function valid_email(string $email): bool
{
    return strlen($email) <= 254 && filter_var($email, FILTER_VALIDATE_EMAIL) !== false;
}

/* Length and nothing else.

   No character-class rules on purpose: they push people towards "Passwort1!"
   and are what current guidance (BSI, NIST SP 800-63B) advises against. Twelve
   characters of anything beats eight of four character classes.

   The upper bound is not a security limit but a bcrypt one. Argon2id has no
   input limit; bcrypt silently ignores everything past 72 BYTES, so on a host
   without Argon2 a longer password would appear to be accepted and then be
   equivalent to its first 72 bytes. Refusing above the line is honest; quietly
   truncating is not. */
function valid_password(string $pw): bool
{
    $len = strlen($pw);   // bytes, deliberately: the bcrypt limit is in bytes
    return $len >= 12 && $len <= 72;
}

function hash_password(string $pw): string
{
    /* Argon2id where the build has it -- it is memory-hard, which is what makes
       an offline attack on a stolen database expensive. PASSWORD_DEFAULT is
       bcrypt on every PHP released so far and is the honest fallback rather
       than a refusal to run. */
    $algo = defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT;
    return password_hash($pw, $algo);
}

function public_user(array $row): array
{
    return [
        'username' => $row['username'],
        'email' => $row['email'],
        'createdAt' => $row['created_at'],
    ];
}

/* Start a session and set the cookie. Returns nothing: the cookie IS the
   result. */
function start_session(PDO $pdo, array $config, int $userId): void
{
    $token = random_token(32);
    $seconds = (int) $config['session_days'] * 86400;

    $pdo->prepare('INSERT INTO sessions (token_hash, user_id, created_at, seen_at, expires_at)
                   VALUES (?, ?, ?, ?, ?)')
        ->execute([token_hash($token), $userId, now_iso(), now_iso(), iso_in($seconds)]);

    setcookie(cookie_name($config), $token, [
        'expires' => time() + $seconds,
        'path' => '/',
        'secure' => (bool) $config['cookie_secure'],
        'httponly' => true,
        /* Lax rather than Strict: a password-reset link arrives by mail, and
           Strict would have the app open logged-out on the one click where
           being logged in is the point. Lax still withholds the cookie from
           every cross-site POST, which is what CSRF needs. */
        'samesite' => 'Lax',
    ]);
}

function end_session(PDO $pdo, array $config): void
{
    $token = $_COOKIE[cookie_name($config)] ?? '';
    if ($token !== '') {
        $pdo->prepare('DELETE FROM sessions WHERE token_hash = ?')->execute([token_hash($token)]);
    }
    setcookie(cookie_name($config), '', [
        'expires' => 1,
        'path' => '/',
        'secure' => (bool) $config['cookie_secure'],
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
}

/* The logged-in user, or null. Never throws: a caller that does not need a
   session asks the same question. */
function current_user(PDO $pdo, array $config): ?array
{
    $token = $_COOKIE[cookie_name($config)] ?? '';
    if (!is_string($token) || $token === '') {
        return null;
    }
    $stmt = $pdo->prepare(
        'SELECT u.*, s.created_at AS session_created, s.expires_at AS session_expires
           FROM sessions s JOIN users u ON u.id = s.user_id
          WHERE s.token_hash = ?'
    );
    $stmt->execute([token_hash($token)]);
    $row = $stmt->fetch();
    if (!$row) {
        return null;
    }
    $now = now_iso();
    if ($row['session_expires'] < $now) {
        return null;
    }
    /* A session older than the current password is dead. This is what makes
       "change my password" actually throw the other devices out -- which is the
       reason somebody changes it after losing a phone, and it would be a lie if
       the old sessions kept working. */
    if ($row['session_created'] < $row['pw_changed_at']) {
        return null;
    }

    /* Slide the window forward, but only once a day. Every request would be a
       write on every read -- pointless contention for a value nothing reads at
       that resolution. */
    if ($row['session_expires'] < iso_in((int) $config['session_days'] * 86400 - 86400)) {
        $pdo->prepare('UPDATE sessions SET seen_at = ?, expires_at = ? WHERE token_hash = ?')
            ->execute([$now, iso_in((int) $config['session_days'] * 86400), token_hash($token)]);
    }
    return $row;
}

function require_user(PDO $pdo, array $config): array
{
    $user = current_user($pdo, $config);
    if ($user === null) {
        fail(401, 'not_logged_in', 'This endpoint needs a session.');
    }
    return $user;
}

/* Find an account by whatever was typed into the single login field. The "@"
   decides, which is exactly why valid_username() forbids it. */
function find_login(PDO $pdo, string $login): ?array
{
    $column = str_contains($login, '@') ? 'email_fold' : 'username_fold';
    $stmt = $pdo->prepare('SELECT * FROM users WHERE ' . $column . ' = ?');
    $stmt->execute([fold($login)]);
    $row = $stmt->fetch();
    return $row ?: null;
}
