CREATE TABLE IF NOT EXISTS items (
  id BIGSERIAL PRIMARY KEY,
  market_hash_name TEXT NOT NULL UNIQUE,
  appid INTEGER NOT NULL DEFAULT 730,
  is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS price_snapshots (
  id BIGSERIAL PRIMARY KEY,
  item_id BIGINT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  source TEXT NOT NULL CHECK (source IN ('aim', 'steam')),
  price NUMERIC(12, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  volume_24h INTEGER NOT NULL DEFAULT 0,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS opportunities (
  id BIGSERIAL PRIMARY KEY,
  item_id BIGINT NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  aim_price NUMERIC(12, 2) NOT NULL,
  steam_expected_sell NUMERIC(12, 2) NOT NULL,
  steam_fee NUMERIC(5, 4) NOT NULL,
  expected_profit NUMERIC(12, 2) NOT NULL,
  expected_roi NUMERIC(8, 4) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('new', 'approved', 'rejected', 'expired')) DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trades (
  id BIGSERIAL PRIMARY KEY,
  opportunity_id BIGINT NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (
    status IN (
      'buy_placed',
      'waiting_offer',
      'offer_received',
      'accepted',
      'listed',
      'sold',
      'failed'
    )
  ) DEFAULT 'buy_placed',
  budget_reserved NUMERIC(12, 2) NOT NULL,
  actual_buy_price NUMERIC(12, 2),
  actual_sell_price_net NUMERIC(12, 2),
  profit_realized NUMERIC(12, 2),
  opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  closed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS steam_offers (
  id BIGSERIAL PRIMARY KEY,
  trade_id BIGINT NOT NULL REFERENCES trades(id) ON DELETE CASCADE,
  offer_id TEXT NOT NULL,
  partner_steamid64 TEXT NOT NULL,
  offer_state TEXT NOT NULL,
  received_items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (offer_id)
);

CREATE TABLE IF NOT EXISTS audit_events (
  id BIGSERIAL PRIMARY KEY,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_items_enabled ON items(is_enabled);
CREATE INDEX IF NOT EXISTS idx_price_snapshots_item_source ON price_snapshots(item_id, source, captured_at DESC);
CREATE INDEX IF NOT EXISTS idx_opportunities_status ON opportunities(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trades_status ON trades(status, opened_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_events_entity ON audit_events(entity_type, entity_id, created_at DESC);
