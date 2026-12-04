-- VisionCare — schéma initial (PostgreSQL 16)
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name    VARCHAR(80)  NOT NULL,
  last_name     VARCHAR(80)  NOT NULL,
  birth_year    SMALLINT CHECK (birth_year BETWEEN 1900 AND 2100),
  role          VARCHAR(10)  NOT NULL DEFAULT 'USER' CHECK (role IN ('USER','ADMIN')),
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE refresh_tokens (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id  UUID NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ
);
CREATE INDEX idx_refresh_user ON refresh_tokens(user_id);

CREATE TABLE brands (
  id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE,
  country VARCHAR(80)
);

CREATE TABLE glasses (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id    UUID NOT NULL REFERENCES brands(id),
  name        VARCHAR(120) NOT NULL,
  type        VARCHAR(10)  NOT NULL CHECK (type IN ('vue','soleil')),
  shape       VARCHAR(20)  NOT NULL,
  color       VARCHAR(30)  NOT NULL,
  material    VARCHAR(30)  NOT NULL,
  price_cents INTEGER      NOT NULL CHECK (price_cents >= 0),
  styles      TEXT[]       NOT NULL DEFAULT '{}',
  description TEXT,
  image_url   TEXT,
  in_stock    BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT now()
);
CREATE INDEX idx_glasses_type_price ON glasses(type, price_cents);
CREATE INDEX idx_glasses_brand ON glasses(brand_id);
CREATE INDEX idx_glasses_search ON glasses USING GIN (to_tsvector('french', name || ' ' || coalesce(description,'')));

CREATE TABLE test_results (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type        VARCHAR(10) NOT NULL CHECK (type IN ('LETTERS','COMFORT')),
  eye         VARCHAR(5)  CHECK (eye IN ('RIGHT','LEFT','BOTH')),
  score_json  JSONB       NOT NULL,
  summary_key VARCHAR(60) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_results_user_date ON test_results(user_id, created_at DESC);

CREATE TABLE favorites (
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  glasses_id UUID NOT NULL REFERENCES glasses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, glasses_id)
);

CREATE TABLE audit_log (
  id         BIGSERIAL PRIMARY KEY,
  actor_id   UUID REFERENCES users(id) ON DELETE SET NULL,
  action     VARCHAR(40) NOT NULL,         -- CREATE_GLASSES, UPDATE_GLASSES, DELETE_BRAND...
  entity     VARCHAR(40) NOT NULL,
  entity_id  UUID,
  diff_json  JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE assistant_messages (
  id              BIGSERIAL PRIMARY KEY,
  conversation_id UUID NOT NULL,
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role            VARCHAR(10) NOT NULL CHECK (role IN ('user','assistant')),
  content         TEXT NOT NULL,
  tokens          INTEGER,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_msg_conv ON assistant_messages(conversation_id, id);
