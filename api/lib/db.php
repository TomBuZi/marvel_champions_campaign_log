<?php
/* The database handle, and the only place schema.sql is applied. */

declare(strict_types=1);

function db(array $config): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $path = $config['db'];
    $dir = dirname($path);
    if (!is_dir($dir)) {
        /* Deliberately not created here. A wrong path in config.php would
           otherwise silently produce an empty database somewhere nobody looks
           -- and the symptom, "all my sheets are gone", arrives days later. */
        fail(500, 'no_db_dir', 'Database directory does not exist: ' . $dir);
    }

    $fresh = !file_exists($path);
    try {
        $pdo = new PDO('sqlite:' . $path, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
    } catch (PDOException $e) {
        fail(500, 'db_open', 'Cannot open the database.');
    }

    /* WAL, because the default rollback journal locks the whole file for the
       duration of a write and shared hosting runs several PHP workers at once:
       two devices of the same household syncing in the same second is the
       normal case here, not a corner one. */
    $pdo->exec('PRAGMA journal_mode = WAL');
    /* Foreign keys are OFF by default in SQLite, per connection. Every ON
        DELETE CASCADE in schema.sql is inert without this line -- deleting an
        account would leave its sheets behind forever. */
    $pdo->exec('PRAGMA foreign_keys = ON');
    /* Rather than failing a concurrent write outright. Five seconds is far more
       than any statement here needs and far less than a request timeout. */
    $pdo->exec('PRAGMA busy_timeout = 5000');

    /* Applied on every request, not just the first: every statement in the file
        is IF NOT EXISTS, so this costs one cheap pass and removes the deployment
        step that gets forgotten. A schema change ships by editing schema.sql and
        uploading it. */
    $pdo->exec(file_get_contents(__DIR__ . '/../schema.sql'));

    if ($fresh) {
        /* Only the owner. On shared hosting the neighbours are on the same
           machine, and the directory above may be more generous than it looks. */
        @chmod($path, 0600);
    }

    return $pdo;
}

/* Housekeeping, run on a small fraction of requests rather than from cron:
   shared hosting may not have cron, and this is a handful of deletes.

   All three are deletions of things that have no further purpose, which is also
   the DSGVO answer for them: an expired session and a used reset token are not
   kept "just in case". */
function db_sweep(PDO $pdo): void
{
    if (random_int(1, 50) !== 1) {
        return;
    }
    $now = now_iso();
    $pdo->prepare('DELETE FROM sessions WHERE expires_at < ?')->execute([$now]);
    $pdo->prepare('DELETE FROM resets   WHERE expires_at < ?')->execute([$now]);
    $pdo->prepare('DELETE FROM throttle WHERE reset_at  < ?')->execute([$now]);
}
