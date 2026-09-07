<?php
/* Request and response plumbing. Nothing here knows what a campaign log is. */

declare(strict_types=1);

/* Every failure leaves through here, and every failure carries a machine
   readable CODE as well as a sentence.

   The code is what the client shows a translated message for: the app is
   bilingual and the server is not, so a German user must never be handed an
   English sentence out of a PHP file. The sentence is for the developer reading
   a network tab, and for the handful of clients that predate a new code. */
function fail(int $status, string $code, string $message = ''): never
{
    send($status, ['error' => $code, 'message' => $message]);
}

function send(int $status, array $body): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    /* The API answers with data, never with a page. Telling the browser not to
       sniff closes the one way a stored sheet's text could be replayed as
       something executable. */
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function send_empty(int $status = 204): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    exit;
}

/* The request body, as text and as decoded JSON.

   Read once and capped. Without a cap a single request can make PHP hold an
   arbitrary amount of memory before anything has been validated -- and the cap
   has to be checked against what was actually read, because Content-Length is
   the caller's claim, not a fact. */
function read_body(int $max): string
{
    $raw = file_get_contents('php://input');
    if ($raw === false) {
        return '';
    }
    if (strlen($raw) > $max) {
        fail(413, 'too_large', 'Request body exceeds the configured limit.');
    }
    return $raw;
}

function read_json(int $max = 1048576): array
{
    $raw = read_body($max);
    if ($raw === '') {
        return [];
    }
    $data = json_decode($raw, true);
    if (!is_array($data)) {
        fail(400, 'bad_json', 'Request body is not a JSON object.');
    }
    return $data;
}

/* A string field out of a decoded body, trimmed.

   Deliberately tolerant about absence and strict about type: a missing field is
   the empty string and the caller decides whether that is allowed, while a
   number or an array where a string belongs is a bug in the caller and says so
   rather than being coerced into something plausible. */
function field(array $body, string $name): string
{
    if (!array_key_exists($name, $body)) {
        return '';
    }
    if (!is_string($body[$name])) {
        fail(400, 'bad_field', 'Field "' . $name . '" must be a string.');
    }
    return trim($body[$name]);
}

/* CSRF, all of it.

   The session cookie is SameSite=Lax, so a cross-site form post never carries
   it; what Lax does NOT cover is a top-level GET, and no GET here changes
   anything. That leaves cross-origin fetch(), which the browser only lets
   through after a preflight this endpoint never approves -- but a browser is
   not the only thing that can speak HTTP, so the Origin header is checked
   outright for every method that writes.

   A MISSING Origin is refused too, not waved through. Some old clients omit it
   on same-origin requests; ours does not, and "absent" is exactly what an
   attacker would arrange if absence were a pass. */
function require_same_origin(array $config): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method === 'GET' || $method === 'HEAD' || $method === 'OPTIONS') {
        return;
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origin !== $config['origin']) {
        fail(403, 'bad_origin', 'Origin does not match the configured app address.');
    }
}

/* ISO-8601 in UTC with milliseconds -- the same shape the client writes into
   updatedAt (new Date().toISOString()). It has to be the same shape because the
   two are compared as STRINGS on both sides to decide which copy of a sheet is
   further along; a server stamp of a different width would sort wrong. */
function now_iso(): string
{
    return (new DateTimeImmutable('now', new DateTimeZone('UTC')))
        ->format('Y-m-d\TH:i:s.v\Z');
}

function iso_in(int $seconds): string
{
    return (new DateTimeImmutable('now', new DateTimeZone('UTC')))
        ->add(new DateInterval('PT' . $seconds . 'S'))
        ->format('Y-m-d\TH:i:s.v\Z');
}

/* URL-safe random token. Used for session cookies, reset links and share ids;
   $bytes decides how much of a secret each of those has to be. */
function random_token(int $bytes): string
{
    return rtrim(strtr(base64_encode(random_bytes($bytes)), '+/', '-_'), '=');
}

/* What actually lands in the database for anything token-shaped. Plain
   SHA-256 without a salt on purpose: the input is already 128+ bits of
   randomness, so there is nothing to brute force and a per-row salt would only
   stop the lookup by primary key that makes this fast. */
function token_hash(string $token): string
{
    return hash('sha256', $token);
}

/* Constant-time comparison for anything an attacker can retry. */
function token_equals(string $a, string $b): bool
{
    return hash_equals($a, $b);
}
