PRAGMA foreign_keys = ON;

CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  phone_e164 TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT,
  failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER,
  password_changed_at INTEGER,
  welcome_email_sent_at INTEGER,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','blocked')),
  rating_avg REAL NOT NULL DEFAULT 5.0,
  rating_count INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE login_codes (
  id TEXT PRIMARY KEY,
  phone_e164 TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  channel TEXT NOT NULL CHECK (channel IN ('whatsapp','sms')),
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_login_codes_phone_created ON login_codes(phone_e164, created_at DESC);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  device_name TEXT,
  platform TEXT,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER,
  created_at INTEGER NOT NULL,
  last_seen_at INTEGER NOT NULL
);
CREATE INDEX idx_sessions_user ON sessions(user_id);

CREATE TABLE password_reset_tokens (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_password_reset_user_created ON password_reset_tokens(user_id, created_at DESC);

CREATE TABLE auth_attempts (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('login','password_reset_request')),
  identifier_hash TEXT NOT NULL,
  ip_hash TEXT,
  success INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_auth_attempts_identifier ON auth_attempts(kind, identifier_hash, created_at DESC);
CREATE INDEX idx_auth_attempts_ip ON auth_attempts(kind, ip_hash, created_at DESC);

-- Registro de envio sem guardar corpo do e-mail nem link de recuperação.
CREATE TABLE email_outbox (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  kind TEXT NOT NULL CHECK (kind IN ('welcome','password_reset')),
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sent','failed')),
  provider_message_id TEXT,
  error TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  sent_at INTEGER,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_email_outbox_status ON email_outbox(status, created_at);

CREATE TABLE driver_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id),
  category TEXT NOT NULL CHECK (category IN ('moto','carro')),
  plate TEXT NOT NULL,
  vehicle_model TEXT,
  vehicle_color TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','suspended')),
  pix_key_type TEXT CHECK (pix_key_type IN ('phone','email','cpf','random')),
  pix_key_encrypted TEXT,
  pix_bank_name TEXT,
  accepts_pix INTEGER NOT NULL DEFAULT 1,
  has_card_machine INTEGER NOT NULL DEFAULT 0,
  approved_at INTEGER,
  rejected_reason TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX idx_driver_plate ON driver_profiles(plate);

CREATE TABLE driver_documents (
  id TEXT PRIMARY KEY,
  driver_user_id TEXT NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL CHECK (kind IN ('cnh','crlv','photo','vehicle_photo','other')),
  storage_key TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  expires_at INTEGER,
  reviewed_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_driver_documents_driver ON driver_documents(driver_user_id);

CREATE TABLE driver_presence (
  driver_user_id TEXT PRIMARY KEY REFERENCES users(id),
  online INTEGER NOT NULL DEFAULT 0,
  lat REAL,
  lng REAL,
  heading REAL,
  accuracy_m REAL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_presence_online ON driver_presence(online, updated_at DESC);

CREATE TABLE rides (
  id TEXT PRIMARY KEY,
  passenger_id TEXT NOT NULL REFERENCES users(id),
  driver_id TEXT REFERENCES users(id),
  category TEXT NOT NULL CHECK (category IN ('moto','carro')),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('pix','dinheiro','maquininha')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN (
    'open','accepted','driver_arrived','in_progress','waiting_stop',
    'completed','cancelled_by_passenger','cancelled_by_driver','expired'
  )),
  origin_label TEXT NOT NULL,
  origin_lat REAL NOT NULL,
  origin_lng REAL NOT NULL,
  destination_label TEXT NOT NULL,
  destination_lat REAL NOT NULL,
  destination_lng REAL NOT NULL,
  distance_m INTEGER NOT NULL CHECK (distance_m >= 0),
  duration_s INTEGER,
  suggested_fare_cents INTEGER NOT NULL,
  offer_fare_cents INTEGER NOT NULL,
  fare_cents INTEGER,
  wait_fee_cents INTEGER NOT NULL DEFAULT 0,
  final_fare_cents INTEGER,
  app_fee_cents INTEGER,
  driver_net_cents INTEGER,
  fee_enabled INTEGER,
  fee_percent_bp INTEGER,
  auto_accept INTEGER NOT NULL DEFAULT 0,
  accepted_proposal_id TEXT,
  payment_confirmed_at INTEGER,
  requested_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  accepted_at INTEGER,
  arrived_at INTEGER,
  started_at INTEGER,
  completed_at INTEGER,
  cancelled_at INTEGER,
  cancel_reason TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX idx_rides_open ON rides(status, category, requested_at DESC);
CREATE INDEX idx_rides_passenger ON rides(passenger_id, created_at DESC);
CREATE INDEX idx_rides_driver ON rides(driver_id, created_at DESC);

CREATE TABLE ride_stops (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id),
  position INTEGER NOT NULL,
  label TEXT NOT NULL,
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  arrived_at INTEGER,
  departed_at INTEGER,
  wait_seconds INTEGER NOT NULL DEFAULT 0,
  wait_fee_cents INTEGER NOT NULL DEFAULT 0,
  UNIQUE(ride_id, position)
);

CREATE TABLE proposals (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id),
  driver_id TEXT NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL CHECK (kind IN ('accept','counter')),
  amount_cents INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','refused','expired','withdrawn')),
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  decided_at INTEGER,
  UNIQUE(ride_id, driver_id, status)
);
CREATE INDEX idx_proposals_ride ON proposals(ride_id, status, amount_cents);

CREATE TABLE ride_events (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id),
  actor_id TEXT,
  type TEXT NOT NULL,
  payload_json TEXT NOT NULL DEFAULT '{}',
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_ride_events_ride ON ride_events(ride_id, created_at);

CREATE TABLE ride_messages (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id),
  sender_id TEXT NOT NULL REFERENCES users(id),
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE wallet_accounts (
  driver_user_id TEXT PRIMARY KEY REFERENCES users(id),
  balance_cents INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL
);

CREATE TABLE wallet_entries (
  id TEXT PRIMARY KEY,
  driver_user_id TEXT NOT NULL REFERENCES users(id),
  kind TEXT NOT NULL CHECK (kind IN ('recharge','ride_fee','adjustment','refund')),
  amount_cents INTEGER NOT NULL,
  balance_after_cents INTEGER NOT NULL,
  ride_id TEXT REFERENCES rides(id),
  recharge_id TEXT,
  description TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_wallet_entries_driver ON wallet_entries(driver_user_id, created_at DESC);

CREATE TABLE pix_recharges (
  id TEXT PRIMARY KEY,
  driver_user_id TEXT NOT NULL REFERENCES users(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents >= 800),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','expired','cancelled','failed')),
  provider TEXT,
  provider_charge_id TEXT,
  pix_copy_paste TEXT,
  pix_qr_code TEXT,
  expires_at INTEGER,
  paid_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE UNIQUE INDEX idx_pix_provider_charge ON pix_recharges(provider, provider_charge_id)
  WHERE provider_charge_id IS NOT NULL;

CREATE TABLE ratings (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id),
  from_user_id TEXT NOT NULL REFERENCES users(id),
  to_user_id TEXT NOT NULL REFERENCES users(id),
  stars INTEGER NOT NULL CHECK (stars BETWEEN 1 AND 5),
  comment TEXT,
  created_at INTEGER NOT NULL,
  UNIQUE(ride_id, from_user_id)
);

CREATE TABLE support_tickets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  ride_id TEXT REFERENCES rides(id),
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','answered','closed')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE support_messages (
  id TEXT PRIMARY KEY,
  ticket_id TEXT NOT NULL REFERENCES support_tickets(id),
  sender_kind TEXT NOT NULL CHECK (sender_kind IN ('user','admin')),
  sender_id TEXT,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL,
  updated_by TEXT
);

INSERT INTO settings(key, value_json, updated_at, updated_by) VALUES
  ('fee_enabled', 'true', 0, 'system'),
  ('fee_percent_bp', '1100', 0, 'system'),
  ('moto_min_cents', '700', 0, 'system'),
  ('moto_per_km_cents', '150', 0, 'system'),
  ('carro_min_cents', '1200', 0, 'system'),
  ('carro_per_km_cents', '220', 0, 'system'),
  ('launch_city', '"Guajará-Mirim"', 0, 'system'),
  ('launch_lat', '-10.792', 0, 'system'),
  ('launch_lng', '-65.344', 0, 'system'),
  ('origin_radius_km', '25', 0, 'system'),
  ('allow_nearby_city_destination', 'true', 0, 'system'),
  ('wait_free_seconds', '300', 0, 'system'),
  ('wait_fee_cents_per_minute', '100', 0, 'system'),
  ('proposal_seconds', '15', 0, 'system'),
  ('ride_request_seconds', '120', 0, 'system');

CREATE TABLE admin_sessions (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL,
  revoked_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE admin_audit_log (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  before_json TEXT,
  after_json TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX idx_admin_audit_created ON admin_audit_log(created_at DESC);
