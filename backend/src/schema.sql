CREATE SCHEMA IF NOT EXISTS training;
SET search_path TO training;

CREATE TABLE IF NOT EXISTS training_clients (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(150) NOT NULL,
  email         VARCHAR(150) NOT NULL UNIQUE,
  phone         VARCHAR(20)  NOT NULL,
  organization  VARCHAR(200),
  designation   VARCHAR(100),
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trainings (
  id            SERIAL PRIMARY KEY,
  title         VARCHAR(250) NOT NULL,
  category      VARCHAR(100),
  description   TEXT,
  objectives    TEXT,
  eligibility   TEXT,
  mode          VARCHAR(30)  DEFAULT 'Offline',   -- Offline / Online / Hybrid
  venue         VARCHAR(250),
  coordinator   VARCHAR(150),
  start_date    DATE NOT NULL,
  end_date      DATE NOT NULL,
  duration_text VARCHAR(100),
  fee           NUMERIC(10,2) NOT NULL DEFAULT 0,
  seats_total   INT NOT NULL DEFAULT 30,
  seats_taken   INT NOT NULL DEFAULT 0,
  status        VARCHAR(20) NOT NULL DEFAULT 'open',  -- open / closed
  created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE SEQUENCE IF NOT EXISTS training_receipt_seq START 1;
CREATE SEQUENCE IF NOT EXISTS training_ticket_seq  START 1;

CREATE TABLE IF NOT EXISTS training_registrations (
  id          SERIAL PRIMARY KEY,
  reg_no      VARCHAR(40) NOT NULL UNIQUE,
  client_id   INT NOT NULL REFERENCES training_clients(id),
  training_id INT NOT NULL REFERENCES trainings(id),
  amount      NUMERIC(10,2) NOT NULL,
  status      VARCHAR(20) NOT NULL DEFAULT 'pending', -- pending / paid / failed / refund_pending
  txn_ref     VARCHAR(100),
  bank_ref    VARCHAR(100),
  receipt_no  VARCHAR(40),
  ticket_no   VARCHAR(40),
  paid_at     TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT now(),
  UNIQUE (client_id, training_id)
);

