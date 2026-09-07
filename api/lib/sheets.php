<?php
/* Storage for campaign sheets, and the share links that point at them.

   THE RULE FOR THIS FILE: a sheet is opaque. The server reads exactly two
   fields out of it -- "id" and "updatedAt" -- and stores the rest of the text
   unchanged, down to the byte. It never normalises, never fills in a default,
   never drops a key it does not recognise.

   That is not laziness, it is the same doctrine the client already follows for
   a sheet it cannot render (README, "Boegen, die diese Version nicht lesen
   kann"). Two devices on different app versions is the normal case in this
   project, not a corner case. A server that tidied a sheet written by a newer
   build would hand the tidied version back to the device that could still read
   it properly, and the loss would be permanent and silent. */

declare(strict_types=1);

/* Unambiguous alphabet: no 0/O, no 1/l/I. A share id gets read off a phone
   screen and typed into another one, and a link that fails because of a glyph
   nobody can tell apart looks like a broken service. */
const SHARE_ALPHABET = '23456789abcdefghjkmnpqrstuvwxyz';
const SHARE_LENGTH = 8;

function make_share_id(): string
{
    $out = '';
    $max = strlen(SHARE_ALPHABET) - 1;
    for ($i = 0; $i < SHARE_LENGTH; $i++) {
        $out .= SHARE_ALPHABET[random_int(0, $max)];
    }
    return $out;
}

function valid_share_id(string $id): bool
{
    return (bool) preg_match('/^[' . SHARE_ALPHABET . ']{' . SHARE_LENGTH . '}$/', $id);
}

/* A sheet id as the client mints it: a UUID. Checked as a shape rather than as
   a UUID version, because the oldest sheets in the wild predate the current
   generator and are still perfectly good keys. */
function valid_sheet_id(string $id): bool
{
    return $id !== '' && strlen($id) <= 64 && (bool) preg_match('/^[A-Za-z0-9_-]+$/', $id);
}

/* The sync index: one row per sheet, without the sheets.

   Deliberately the whole list including tombstones. A client that has been
   offline for a week has to be able to tell "deleted elsewhere" from "not
   uploaded yet", and a missing row says neither. */
function sheet_index(PDO $pdo, int $userId): array
{
    $stmt = $pdo->prepare('SELECT id, updated_at, deleted_at FROM logs WHERE user_id = ?');
    $stmt->execute([$userId]);
    $out = [];
    foreach ($stmt as $row) {
        $out[] = [
            'id' => $row['id'],
            'updatedAt' => $row['updated_at'],
            'deletedAt' => $row['deleted_at'],
        ];
    }
    return $out;
}

/* Store one sheet. $raw is the request body verbatim -- the text that goes into
   the database -- and $parsed is the same thing decoded, used only to read the
   two fields above.

   Returns 'stored' or 'stale'. "Stale" is not an error: two devices editing the
   same campaign is the point of having an account, and the loser of a race has
   simply been told what the winner already knew. The client then pulls the
   newer copy, which is the same last-writer-by-updatedAt rule importBundle()
   has always used for a file. */
function put_sheet(PDO $pdo, array $config, int $userId, string $id, string $raw, array $parsed): string
{
    if (strlen($raw) > (int) $config['max_sheet_bytes']) {
        fail(413, 'sheet_too_large', 'Sheet exceeds max_sheet_bytes.');
    }
    $updatedAt = $parsed['updatedAt'] ?? '';
    if (!is_string($updatedAt) || $updatedAt === '') {
        fail(400, 'no_updated_at', 'A sheet must carry an updatedAt timestamp.');
    }
    /* The id in the address and the id in the body have to agree, or a sync
       bug on one device could quietly overwrite a different sheet on the
       server. */
    $bodyId = $parsed['id'] ?? '';
    if (!is_string($bodyId) || $bodyId !== $id) {
        fail(400, 'id_mismatch', 'The id in the body does not match the address.');
    }

    $stmt = $pdo->prepare('SELECT updated_at, deleted_at FROM logs WHERE user_id = ? AND id = ?');
    $stmt->execute([$userId, $id]);
    $existing = $stmt->fetch();

    if ($existing) {
        /* String comparison, because both sides are the same fixed-width ISO
           shape -- see now_iso(). Equal timestamps count as stale: re-uploading
           an unchanged sheet is what every startup sync does, and rewriting the
           row for it would burn a write per device per visit. */
        if ($updatedAt <= $existing['updated_at']) {
            return 'stale';
        }
        $pdo->prepare('UPDATE logs SET updated_at = ?, blob = ?, deleted_at = NULL
                       WHERE user_id = ? AND id = ?')
            ->execute([$updatedAt, $raw, $userId, $id]);
        return 'stored';
    }

    /* Only new sheets count against the quota: an account at the limit must
       still be able to save the sheets it already has, or the limit would turn
       into data loss instead of a stop. Tombstones are counted too -- they are
       rows, and not counting them would make deleting and re-adding a way
       around the cap. */
    $count = $pdo->prepare('SELECT COUNT(*) FROM logs WHERE user_id = ?');
    $count->execute([$userId]);
    if ((int) $count->fetchColumn() >= (int) $config['max_sheets']) {
        fail(409, 'too_many_sheets', 'This account holds the maximum number of sheets.');
    }

    $pdo->prepare('INSERT INTO logs (user_id, id, updated_at, deleted_at, blob) VALUES (?, ?, ?, NULL, ?)')
        ->execute([$userId, $id, $updatedAt, $raw]);
    return 'stored';
}

function get_sheet(PDO $pdo, int $userId, string $id): ?array
{
    $stmt = $pdo->prepare('SELECT updated_at, deleted_at, blob FROM logs WHERE user_id = ? AND id = ?');
    $stmt->execute([$userId, $id]);
    $row = $stmt->fetch();
    return $row ?: null;
}

/* Delete a sheet: a tombstone, plus the blob thrown away.

   Both halves matter. The tombstone is what tells the other devices; dropping
   the blob is what makes "delete" mean deleted -- keeping the content beside a
   deleted_at would be a soft delete, and a soft delete of somebody's data is
   not a deletion in any sense they would recognise.

   The share link goes with it. A revoked-by-deletion link that kept working
   would be the worst kind of surprise. */
function delete_sheet(PDO $pdo, int $userId, string $id): void
{
    $pdo->prepare('UPDATE logs SET deleted_at = ?, updated_at = ?, blob = NULL
                   WHERE user_id = ? AND id = ?')
        ->execute([now_iso(), now_iso(), $userId, $id]);
    $pdo->prepare('DELETE FROM shares WHERE user_id = ? AND log_id = ?')->execute([$userId, $id]);
}

/* Hand out the share id for a sheet, making one if there is none.

   Idempotent on purpose: the group keeps the same address for the whole
   campaign, so pressing "share" again in week three has to produce the link
   that is already in the group chat, not a second one. */
function share_for(PDO $pdo, int $userId, string $id): string
{
    $stmt = $pdo->prepare('SELECT share_id FROM shares WHERE user_id = ? AND log_id = ?');
    $stmt->execute([$userId, $id]);
    $found = $stmt->fetchColumn();
    if (is_string($found) && $found !== '') {
        return $found;
    }

    /* Retried rather than trusted: 40 bits of randomness make a collision
       vanishingly unlikely, and "vanishingly unlikely" is not the same as
       "handled". */
    for ($try = 0; $try < 8; $try++) {
        $share = make_share_id();
        try {
            $pdo->prepare('INSERT INTO shares (share_id, user_id, log_id, created_at) VALUES (?, ?, ?, ?)')
                ->execute([$share, $userId, $id, now_iso()]);
            return $share;
        } catch (PDOException $e) {
            // Taken -- draw again.
        }
    }
    fail(500, 'share_id_exhausted', 'Could not allocate a share id.');
}

function revoke_share(PDO $pdo, int $userId, string $id): void
{
    $pdo->prepare('DELETE FROM shares WHERE user_id = ? AND log_id = ?')->execute([$userId, $id]);
}

/* Resolve a share id to a sheet. No session involved: the reader of a shared
   sheet is usually a player who has no account at all.

   A deleted sheet resolves to nothing even if a row somehow survived, so the
   two conditions are both spelled out rather than relying on delete_sheet()
   having cleaned up. */
function sheet_by_share(PDO $pdo, string $shareId): ?string
{
    $stmt = $pdo->prepare(
        'SELECT l.blob FROM shares s
           JOIN logs l ON l.user_id = s.user_id AND l.id = s.log_id
          WHERE s.share_id = ? AND l.deleted_at IS NULL AND l.blob IS NOT NULL'
    );
    $stmt->execute([$shareId]);
    $blob = $stmt->fetchColumn();
    return is_string($blob) ? $blob : null;
}
