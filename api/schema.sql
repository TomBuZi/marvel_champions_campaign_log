-- Schema for the account backend. Applied by lib/db.php on first request and
-- after every deployment; every statement is IF NOT EXISTS, so running it again
-- costs nothing and there is no separate migration step to forget.
--
-- Two rules run through the whole file and explain most of its shape:
--
--   * The server stores a sheet as OPAQUE TEXT. It reads exactly two fields out
--     of the JSON -- the id and updatedAt -- and writes the rest back byte for
--     byte. That is the same doctrine the client already follows for a sheet it
--     cannot render (see "Boegen, die diese Version nicht lesen kann" in the
--     README): a store that normalises would quietly drop the fields of a newer
--     build and hand the damage on to the device that could still read them.
--
--   * Nothing personal is recorded that the feature does not need. There is no
--     IP column, no user agent, no access log table. The one place an address is
--     needed at all -- throttling -- keeps a keyed hash instead, which cannot be
--     turned back into an address without the pepper.

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY,
  -- The name as typed, and a folded copy for uniqueness and for logging in.
  -- Two columns rather than one lowercased column: people want their own
  -- capitalisation back on screen, and "Tom" and "tom" must still be one
  -- account.
  username      TEXT    NOT NULL,
  username_fold TEXT    NOT NULL UNIQUE,
  email         TEXT    NOT NULL,
  email_fold    TEXT    NOT NULL UNIQUE,
  pw_hash       TEXT    NOT NULL,
  created_at    TEXT    NOT NULL,
  -- Bumped by every password change and every reset. Sessions older than this
  -- are refused, so "change the password" really does throw the other devices
  -- out -- which is the whole reason someone changes it after a scare.
  pw_changed_at TEXT    NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  -- The SHA-256 of the cookie value, never the value itself. A stolen database
  -- then does not hand over working sessions.
  token_hash TEXT    PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT    NOT NULL,
  seen_at    TEXT    NOT NULL,
  expires_at TEXT    NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

CREATE TABLE IF NOT EXISTS resets (
  token_hash TEXT    PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT    NOT NULL,
  expires_at TEXT    NOT NULL,
  -- Kept rather than deleted on use, so a token that arrives twice can be told
  -- apart from one that never existed. Cleaned out with the expired ones.
  used_at    TEXT
);
CREATE INDEX IF NOT EXISTS resets_user ON resets(user_id);

CREATE TABLE IF NOT EXISTS logs (
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- The client's own GUID. The server does not mint sheet ids: the sheet exists
  -- offline before any account does, and re-keying it here would break the
  -- match on the next sync.
  id         TEXT    NOT NULL,
  -- Copied out of the blob so the sync index can be answered without reading
  -- (or parsing) every sheet. The blob stays the truth; this is a projection.
  updated_at TEXT    NOT NULL,
  -- A tombstone rather than a DELETE: a device that has been offline for a week
  -- must learn that a sheet was deleted, and a missing row is indistinguishable
  -- from one it has not uploaded yet.
  deleted_at TEXT,
  blob       TEXT,
  PRIMARY KEY (user_id, id)
);

CREATE TABLE IF NOT EXISTS shares (
  -- Short, random, and the whole address anyone needs. Its own primary key
  -- because it is looked up without a user: the reader of a shared sheet is
  -- usually not logged in at all.
  share_id   TEXT    PRIMARY KEY,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_id     TEXT    NOT NULL,
  created_at TEXT    NOT NULL,
  -- One live link per sheet, so "share" is idempotent and the group keeps the
  -- same address for the whole campaign. Revoking deletes the row; the next
  -- share hands out a NEW id rather than reviving the old one.
  UNIQUE (user_id, log_id)
);

CREATE TABLE IF NOT EXISTS throttle (
  -- route + ":" + keyed hash of the caller. See lib/rate.php for why it is
  -- hashed and what that does and does not buy.
  bucket   TEXT    PRIMARY KEY,
  count    INTEGER NOT NULL,
  reset_at TEXT    NOT NULL
);
