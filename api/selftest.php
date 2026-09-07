<?php
/* A once-after-deployment check. Shared hosting has no SSH and no error log you
   can watch, so the four things that actually go wrong on a first install --
   the config, the database directory, the password algorithm and mail -- are
   otherwise discovered one at a time by a user who cannot report them.

   OFF BY DEFAULT. It answers nothing at all unless config.php sets a non-empty
   'selftest_token' and the request carries it. Set it, load the page, read the
   four lines, remove the line from config.php again. It is not a monitoring
   endpoint and there is no reason to leave it reachable.

   Left running it would be a modest information leak -- PHP version, a path,
   whether mail works -- which is exactly the sort of thing that ends up
   forgotten, hence the deliberate friction of a token that has no default. */

declare(strict_types=1);

require __DIR__ . '/lib/http.php';

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    http_response_code(500);
    header('Content-Type: text/plain; charset=utf-8');
    echo "api/config.php is missing. Copy api/config.sample.php and fill it in.\n";
    exit;
}
$config = require $configFile;
require __DIR__ . '/lib/db.php';
require __DIR__ . '/lib/mail.php';

$token = (string) ($config['selftest_token'] ?? '');
$given = (string) ($_GET['t'] ?? '');
if ($token === '' || !hash_equals($token, $given)) {
    /* 404, not 403: a wrong token should not confirm that there is a right one. */
    http_response_code(404);
    exit;
}

header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');

$lines = [];
$ok = true;
function say(string $label, bool $good, string $detail): void
{
    global $lines, $ok;
    $lines[] = ($good ? '  OK   ' : '  FAIL ') . str_pad($label, 26) . $detail;
    if (!$good) {
        $ok = false;
    }
}

say('PHP version', PHP_VERSION_ID >= 80100, PHP_VERSION . ' (8.1 or newer needed)');

say('PDO SQLite', extension_loaded('pdo_sqlite'),
    extension_loaded('pdo_sqlite') ? 'present' : 'missing -- the backend cannot store anything');

/* Not optional, and easy to miss because everything else works without it:
   fold() lowercases usernames with it (byte-wise strtolower would let "MÜLLER"
   and "müller" both register) and the reset mail encodes its headers with it. */
say('mbstring', extension_loaded('mbstring'),
    extension_loaded('mbstring') ? 'present' : 'missing -- logins and the reset mail need it');

/* Argon2id is not required, but its absence is worth knowing about: without it
   passwords fall back to bcrypt, which is fine and is also why this is not a
   failure. */
say('Argon2id', true,
    defined('PASSWORD_ARGON2ID') ? 'available' : 'absent -- falling back to bcrypt, which is acceptable');

$dir = dirname((string) $config['db']);
say('Database directory', is_dir($dir) && is_writable($dir),
    $dir . (is_dir($dir) ? (is_writable($dir) ? ' (writable)' : ' EXISTS BUT IS NOT WRITABLE') : ' DOES NOT EXIST'));

/* The one check that has to be inside the document root to be meaningful: if a
   browser can read the database file, nothing else here matters. */
$root = realpath($_SERVER['DOCUMENT_ROOT'] ?? '');
$dbReal = realpath($dir);
say('Database out of docroot', !$root || !$dbReal || !str_starts_with($dbReal, $root),
    (!$root || !$dbReal || !str_starts_with($dbReal, $root))
        ? 'yes'
        : 'NO -- move it above the document root, see config.sample.php');

if (extension_loaded('pdo_sqlite') && is_dir($dir) && is_writable($dir)) {
    try {
        $pdo = db($config);
        $count = (int) $pdo->query('SELECT COUNT(*) FROM users')->fetchColumn();
        say('Schema applied', true, $count . ' account(s) on record');
    } catch (Throwable $e) {
        say('Schema applied', false, 'the schema could not be applied');
    }
}

say('Origin configured', str_starts_with((string) $config['origin'], 'http') &&
    !str_contains((string) $config['origin'], 'example.'),
    (string) $config['origin']);

say('Pepper set', (string) $config['pepper'] !== 'CHANGE-ME' && strlen((string) $config['pepper']) >= 32,
    'must be 32+ characters and not the placeholder');

say('Cookie secure', (bool) $config['cookie_secure'] || !str_starts_with((string) $config['origin'], 'https'),
    $config['cookie_secure'] ? 'on' : 'OFF -- only acceptable for a local http test');

/* Mail last, because it is the only check with a side effect. Sent to the
   configured sender address: it is a mailbox on this domain by definition, so
   nobody else gets a test mail, and it exercises exactly the path a reset
   uses. A "true" here only means the host accepted the message -- whether it
   arrives is what the inbox is for. */
if (isset($_GET['mail'])) {
    $sent = send_reset_mail($config, (string) $config['mail_from'], 'selftest',
        rtrim((string) $config['origin'], '/') . '/#reset=this-is-only-a-test', 60);
    say('Mail accepted', $sent, $sent
        ? 'sent to ' . $config['mail_from'] . ' -- now check that it ARRIVES'
        : 'mail() refused it; see docs/BETRIEB.md');
} else {
    $lines[] = '  --   ' . str_pad('Mail', 26) . 'not tested; add &mail=1 to send one to ' . $config['mail_from'];
}

echo ($ok ? "All checks passed.\n\n" : "Something is wrong.\n\n");
echo implode("\n", $lines) . "\n\n";
echo "Remove 'selftest_token' from api/config.php when you are done.\n";
