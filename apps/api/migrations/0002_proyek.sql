ALTER TABLE users ADD COLUMN admin boolean NOT NULL DEFAULT false;

-- One row per attempt, so earlier remarks stay readable. The states are in docs/skill-tree.md.
CREATE TABLE projects (
  id         uuid PRIMARY KEY,
  user_id    uuid NOT NULL REFERENCES users ON DELETE CASCADE,
  trunk      text NOT NULL CHECK (length(trunk) BETWEEN 1 AND 40),
  code_url   text CHECK (length(code_url) <= 300),
  live_url   text CHECK (length(live_url) <= 300),
  story      text NOT NULL CHECK (length(story) BETWEEN 1 AND 1000),
  status     text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'returned', 'accepted')),
  remark     text CHECK (length(remark) <= 1000),
  sent_at    timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz,
  decided_by uuid REFERENCES users ON DELETE SET NULL,
  CHECK (code_url IS NOT NULL OR live_url IS NOT NULL),
  CHECK ((status = 'waiting') = (decided_at IS NULL)),
  CHECK (status <> 'returned' OR remark IS NOT NULL)
);
-- At most one that waits or is accepted, whatever arrives at the same moment.
CREATE UNIQUE INDEX projects_one_open ON projects (user_id, trunk) WHERE status IN ('waiting', 'accepted');
CREATE INDEX projects_user ON projects (user_id, sent_at);
CREATE INDEX projects_queue ON projects (sent_at) WHERE status = 'waiting';
CREATE INDEX projects_decided ON projects (decided_at) WHERE status <> 'waiting';
CREATE INDEX projects_decider ON projects (decided_by);
