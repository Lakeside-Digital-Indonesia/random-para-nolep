CREATE TABLE users (
  id            uuid PRIMARY KEY,
  email         text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) <= 254),
  -- Empty for someone who only comes in through Google.
  password_hash text,
  username      text UNIQUE CHECK (username ~ '^[a-z0-9_]{3,20}$'),
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Only the hash is kept, so a leaked table opens no account.
CREATE TABLE sessions (
  token_hash bytea PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX sessions_expiry ON sessions (expires_at);

CREATE TABLE resets (
  token_hash bytea PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  expires_at timestamptz NOT NULL
);
CREATE INDEX resets_user ON resets (user_id);

-- One per person, so replacing a photo or removing the account leaves nothing behind.
CREATE TABLE photos (
  user_id uuid PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  id      uuid NOT NULL UNIQUE,
  body    bytea NOT NULL
);

-- What happened, never a score. The id comes from the browser, so sending twice is harmless.
CREATE TABLE events (
  seq     bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  user_id uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  id      uuid NOT NULL,
  at      timestamptz NOT NULL,
  lesson  text NOT NULL CHECK (length(lesson) BETWEEN 1 AND 64),
  scene   text NOT NULL CHECK (length(scene) BETWEEN 1 AND 64),
  kind    text NOT NULL CHECK (kind IN ('guess', 'hint', 'solved', 'passed', 'record')),
  ok      boolean,
  value   double precision,
  thought text CHECK (length(thought) <= 500),
  truth   text CHECK (length(truth) <= 500),
  PRIMARY KEY (user_id, id)
);
CREATE INDEX events_since ON events (user_id, seq);

-- Bookmarks inside unfinished lessons. The newest change wins; part 0 means finished or started over.
CREATE TABLE places (
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  lesson     text NOT NULL CHECK (length(lesson) BETWEEN 1 AND 64),
  part       int NOT NULL CHECK (part BETWEEN 0 AND 1000),
  changed_at timestamptz NOT NULL,
  PRIMARY KEY (user_id, lesson)
);

-- Letters waiting to be sent. A row goes away once sent, and the reset link in it with it.
CREATE TABLE mails (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  recipient  text NOT NULL,
  subject    text NOT NULL,
  body       text NOT NULL,
  attempts   int NOT NULL DEFAULT 0,
  next_at    timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX mails_next ON mails (next_at);
