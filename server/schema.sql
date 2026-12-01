-- NGSF database schema. Run with `npm run setup` (it also loads seed.sql).
-- Setup starts from scratch: it drops these tables first, so any data in them is lost.

-- gen_random_uuid() and crypt()/gen_salt() for password hashing.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

DROP TABLE IF EXISTS attendance, sessions, announcements, classes, profiles CASCADE;

-- One row per account. Passwords are stored only as bcrypt hashes.
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE CHECK (email = lower(email)),
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL CHECK (length(trim(full_name)) BETWEEN 1 AND 120),
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('member', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  birth_date DATE,
  phone TEXT NOT NULL DEFAULT '',
  emergency_contact_name TEXT NOT NULL DEFAULT '',
  emergency_contact_phone TEXT NOT NULL DEFAULT '',
  -- The member's photo as a JPEG data URL (the browser shrinks it to 256x256 first).
  avatar TEXT
);

-- Signed-in browsers. The token is sent in the Authorization header.
CREATE TABLE sessions (
  token TEXT PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- The weekly timetable shown in the member and admin portals.
CREATE TABLE classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day SMALLINT NOT NULL CHECK (day BETWEEN 1 AND 7), -- ISO weekday, 1 = Monday
  starts_at TIME NOT NULL,
  name TEXT NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 80),
  tags TEXT[] NOT NULL CHECK (cardinality(tags) > 0),
  label TEXT CHECK (length(label) <= 40),
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'cancelled'))
);

CREATE TABLE announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL CHECK (length(trim(title)) BETWEEN 1 AND 120),
  body TEXT NOT NULL CHECK (length(trim(body)) BETWEEN 1 AND 2000),
  category TEXT NOT NULL CHECK (category IN ('general', 'closure', 'schedule', 'tournament')),
  published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ
);

-- Who was present at which class on which date.
CREATE TABLE attendance (
  member_id UUID NOT NULL REFERENCES profiles (id) ON DELETE CASCADE,
  class_id UUID NOT NULL REFERENCES classes (id) ON DELETE CASCADE,
  class_date DATE NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  recorded_by UUID REFERENCES profiles (id) ON DELETE SET NULL,
  PRIMARY KEY (member_id, class_id, class_date)
);

CREATE INDEX attendance_class_date_idx ON attendance (class_id, class_date);
CREATE INDEX sessions_profile_idx ON sessions (profile_id);
