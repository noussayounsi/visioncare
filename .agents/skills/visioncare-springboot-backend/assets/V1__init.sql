-- VisionCare — PostgreSQL 16 / Flyway V1
-- Devise : TND. NUMERIC(12,3) conserve les millimes (1 TND = 1000 millimes).
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(254) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL,
  role VARCHAR(10) NOT NULL DEFAULT 'USER' CHECK (role IN ('USER','ADMIN')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ck_users_email_not_blank CHECK (length(trim(email)) > 0)
);

CREATE TABLE refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  family_id UUID NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);

CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  min_budget_tnd NUMERIC(12,3),
  max_budget_tnd NUMERIC(12,3),
  preferred_styles TEXT[] NOT NULL DEFAULT '{}',
  preferred_shapes TEXT[] NOT NULL DEFAULT '{}',
  preferred_materials TEXT[] NOT NULL DEFAULT '{}',
  preferred_colors TEXT[] NOT NULL DEFAULT '{}',
  preferred_brands TEXT[] NOT NULL DEFAULT '{}',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ck_preferences_budget CHECK (
    (min_budget_tnd IS NULL OR min_budget_tnd >= 0) AND
    (max_budget_tnd IS NULL OR max_budget_tnd >= 0) AND
    (min_budget_tnd IS NULL OR max_budget_tnd IS NULL OR min_budget_tnd <= max_budget_tnd)
  )
);

CREATE TABLE brands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(80) NOT NULL UNIQUE,
  country VARCHAR(80),
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE glasses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id UUID NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  name VARCHAR(120) NOT NULL,
  reference VARCHAR(80) UNIQUE,
  type VARCHAR(16) NOT NULL CHECK (type IN ('PRESCRIPTION','SUNGLASSES')),
  shape VARCHAR(30) NOT NULL,
  color VARCHAR(40) NOT NULL,
  material VARCHAR(40) NOT NULL,
  style VARCHAR(40),
  price_tnd NUMERIC(12,3) NOT NULL CHECK (price_tnd >= 0),
  description TEXT,
  image_url TEXT,
  in_stock BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT ck_glasses_name_not_blank CHECK (length(trim(name)) > 0)
);
CREATE INDEX idx_glasses_type_price ON glasses(type, price_tnd);
CREATE INDEX idx_glasses_brand ON glasses(brand_id);
CREATE INDEX idx_glasses_search ON glasses USING GIN
  (to_tsvector('french', name || ' ' || coalesce(description,'')));

CREATE TABLE visual_tests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  description TEXT,
  type VARCHAR(20) NOT NULL CHECK (type IN ('LETTERS','COMFORT')),
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE test_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  visual_test_id UUID REFERENCES visual_tests(id) ON DELETE SET NULL,
  type VARCHAR(10) NOT NULL CHECK (type IN ('LETTERS','COMFORT')),
  eye VARCHAR(5) CHECK (eye IN ('RIGHT','LEFT','BOTH')),
  score_json JSONB NOT NULL,
  summary_key VARCHAR(60) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_test_results_user_date ON test_results(user_id, created_at DESC);

CREATE TABLE recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  budget_max_tnd NUMERIC(12,3) CHECK (budget_max_tnd IS NULL OR budget_max_tnd >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_recommendations_user_date ON recommendations(user_id, created_at DESC);

CREATE TABLE recommendation_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recommendation_id UUID NOT NULL REFERENCES recommendations(id) ON DELETE CASCADE,
  glasses_id UUID NOT NULL REFERENCES glasses(id) ON DELETE RESTRICT,
  compatibility_score NUMERIC(5,2) NOT NULL CHECK (compatibility_score BETWEEN 0 AND 100),
  explanation TEXT NOT NULL,
  position SMALLINT NOT NULL CHECK (position > 0),
  UNIQUE(recommendation_id, glasses_id),
  UNIQUE(recommendation_id, position)
);

CREATE TABLE favorites (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  glasses_id UUID NOT NULL REFERENCES glasses(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, glasses_id)
);

CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(180),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_ai_conversations_user_date ON ai_conversations(user_id, updated_at DESC);

CREATE TABLE assistant_messages (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  conversation_id UUID NOT NULL REFERENCES ai_conversations(id) ON DELETE CASCADE,
  role VARCHAR(10) NOT NULL CHECK (role IN ('USER','ASSISTANT')),
  content TEXT NOT NULL CHECK (length(trim(content)) > 0),
  tokens INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_assistant_messages_conversation ON assistant_messages(conversation_id, id);

CREATE TABLE audit_log (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(40) NOT NULL,
  entity VARCHAR(40) NOT NULL,
  entity_id UUID,
  diff_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_log_entity_date ON audit_log(entity, entity_id, created_at DESC);

INSERT INTO visual_tests (code, title, description, type) VALUES
('LETTER-READING', 'Lecture de lettres',
 'Exercice indicatif ; ne constitue pas un examen médical.', 'LETTERS'),
('COMFORT-QUESTIONNAIRE', 'Questionnaire de confort visuel',
 'Questionnaire éducatif ; ne constitue pas un diagnostic.', 'COMFORT');
