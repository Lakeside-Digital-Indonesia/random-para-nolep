-- Google's own id for the person. Their address at Google may change; this does not.
ALTER TABLE users ADD COLUMN google_sub text UNIQUE CHECK (length(google_sub) BETWEEN 1 AND 255);

-- Someone Google vouched for, whose address already has an account with a password. The two are joined once they give that password.
CREATE TABLE joins (
  token_hash bytea PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  google_sub text NOT NULL,
  expires_at timestamptz NOT NULL
);
CREATE INDEX joins_user ON joins (user_id);
