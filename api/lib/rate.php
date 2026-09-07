<?php
/* Rate limiting for the three endpoints an attacker can retry: logging in,
   registering, and asking for a reset mail.

   The caller is identified by a KEYED HASH of their address, never the address
   itself. That is not decoration:

     * The table would otherwise be a log of who visited and when, which is the
       one kind of personal data this backend goes out of its way not to keep.
     * A hash keyed with the pepper cannot be reversed by trying all four
       billion IPv4 addresses, which an unkeyed SHA-256 of an IP absolutely can.

   What it does NOT buy: it is still a per-address counter, so it is still
   personal data while the row exists. The rows are short lived and swept, and
   that is the honest description. */

declare(strict_types=1);

function client_key(array $config): string
{
    /* REMOTE_ADDR only. X-Forwarded-For is the caller's own claim unless a
       reverse proxy is known to overwrite it, and trusting it here would let
       anyone reset their own counter by sending a different header -- which
       turns a rate limit into a decoration. Behind a proxy, see docs/BETRIEB.md. */
    $addr = $_SERVER['REMOTE_ADDR'] ?? '';
    return hash_hmac('sha256', $addr, (string) $config['pepper']);
}

/* Count one attempt against a bucket. Returns false once the window is full.

   Fails CLOSED on a database error, which is the opposite of most of this file:
   everywhere else a failure should not lock somebody out of their own sheets,
   but a broken throttle is an open door on exactly the endpoints that need one. */
function rate_ok(PDO $pdo, array $config, string $route, int $limit, int $windowSeconds): bool
{
    $bucket = $route . ':' . client_key($config);
    $now = now_iso();

    $pdo->beginTransaction();
    try {
        $row = $pdo->prepare('SELECT count, reset_at FROM throttle WHERE bucket = ?');
        $row->execute([$bucket]);
        $cur = $row->fetch();

        if (!$cur || $cur['reset_at'] < $now) {
            $pdo->prepare('INSERT INTO throttle (bucket, count, reset_at) VALUES (?, 1, ?)
                           ON CONFLICT(bucket) DO UPDATE SET count = 1, reset_at = excluded.reset_at')
                ->execute([$bucket, iso_in($windowSeconds)]);
            $pdo->commit();
            return true;
        }
        if ((int) $cur['count'] >= $limit) {
            $pdo->commit();
            return false;
        }
        $pdo->prepare('UPDATE throttle SET count = count + 1 WHERE bucket = ?')->execute([$bucket]);
        $pdo->commit();
        return true;
    } catch (PDOException $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        return false;
    }
}

function require_rate(PDO $pdo, array $config, string $route, int $limit, int $windowSeconds): void
{
    if (!rate_ok($pdo, $config, $route, $limit, $windowSeconds)) {
        fail(429, 'rate_limited', 'Too many attempts. Try again later.');
    }
}

/* A successful login clears the counter, so a household on one address does not
   lock itself out by mistyping a password a few times between real logins. The
   attacker gains nothing: clearing it requires the password they are guessing. */
function rate_clear(PDO $pdo, array $config, string $route): void
{
    $pdo->prepare('DELETE FROM throttle WHERE bucket = ?')
        ->execute([$route . ':' . client_key($config)]);
}
