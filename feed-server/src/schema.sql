-- Applied at every start; every statement is safe to run again.

CREATE TABLE IF NOT EXISTS users (
  id           bigserial PRIMARY KEY,
  provider     text        NOT NULL CHECK (provider IN ('github', 'google')),
  provider_id  text        NOT NULL,
  -- GitHub login, kept to match ADMIN_USERS; null for Google
  provider_login text,
  handle       text        NOT NULL UNIQUE,
  name         text        NOT NULL,
  avatar_url   text,
  banned       boolean     NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, provider_id)
);

-- Only a hash of each token is stored, so a database leak gives no working logins.
CREATE TABLE IF NOT EXISTS sessions (
  token_hash  bytea       PRIMARY KEY,
  user_id     bigint      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at  timestamptz NOT NULL DEFAULT now(),
  expires_at  timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

-- One row per sign-in attempt between "start" and "callback" (CSRF state + PKCE verifier).
CREATE TABLE IF NOT EXISTS oauth_states (
  state       text        PRIMARY KEY,
  provider    text        NOT NULL,
  verifier    text        NOT NULL,
  return_to   text        NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS posts (
  id          bigserial   PRIMARY KEY,
  user_id     bigint      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- Replies point at the post they answer; top-level posts have no parent.
  parent_id   bigint      REFERENCES posts(id) ON DELETE CASCADE,
  body        text        NOT NULL DEFAULT '' CHECK (char_length(body) <= 500),
  created_at  timestamptz NOT NULL DEFAULT now(),
  deleted_at  timestamptz
);
CREATE INDEX IF NOT EXISTS posts_feed   ON posts(id DESC) WHERE parent_id IS NULL AND deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS posts_parent ON posts(parent_id, id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS posts_user   ON posts(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS post_images (
  id        bigserial PRIMARY KEY,
  post_id   bigint    NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  file      text      NOT NULL UNIQUE,
  width     int       NOT NULL,
  height    int       NOT NULL,
  position  smallint  NOT NULL
);
CREATE INDEX IF NOT EXISTS post_images_post ON post_images(post_id, position);

CREATE TABLE IF NOT EXISTS likes (
  user_id    bigint      NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  post_id    bigint      NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, post_id)
);
CREATE INDEX IF NOT EXISTS likes_post ON likes(post_id);
