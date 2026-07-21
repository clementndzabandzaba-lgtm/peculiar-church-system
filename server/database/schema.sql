-- =====================================================================
-- The Peculiar Church - Church Management System
-- Database Schema (SQLite)
-- =====================================================================

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------------------
-- MEMBERS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS members (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    member_code             TEXT NOT NULL UNIQUE,
    first_name              TEXT NOT NULL,
    last_name               TEXT NOT NULL,
    gender                  TEXT NOT NULL CHECK (gender IN ('Male','Female')),
    date_of_birth           TEXT,
    national_id             TEXT,
    phone                   TEXT,
    email                   TEXT UNIQUE,
    address                 TEXT,
    emergency_contact_name  TEXT,
    emergency_contact_phone TEXT,
    join_date               TEXT,
    baptism_status          TEXT NOT NULL DEFAULT 'Not Baptized' CHECK (baptism_status IN ('Baptized','Not Baptized')),
    marital_status          TEXT CHECK (marital_status IN ('Single','Married','Divorced','Widowed')),
    occupation              TEXT,
    photo                   TEXT,
    membership_status       TEXT NOT NULL DEFAULT 'Pending' CHECK (membership_status IN ('Active','Inactive','Pending')),
    created_at              TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at              TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_members_name ON members (last_name, first_name);
CREATE INDEX IF NOT EXISTS idx_members_status ON members (membership_status);

CREATE TRIGGER IF NOT EXISTS trg_members_updated_at
AFTER UPDATE ON members
BEGIN
    UPDATE members SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ---------------------------------------------------------------------
-- USERS (single login table: admins/staff have member_id NULL; members
-- using the member portal have member_id set)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id     INTEGER NULL REFERENCES members(id) ON DELETE CASCADE,
    username      TEXT NOT NULL UNIQUE,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL DEFAULT 'member'
                  CHECK (role IN ('super_admin','pastor','secretary','treasurer','ministry_leader','member')),
    status        TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active','Inactive')),
    last_login_at TEXT,
    created_at    TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);

CREATE TRIGGER IF NOT EXISTS trg_users_updated_at
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ---------------------------------------------------------------------
-- PASSWORD RESETS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS password_resets (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    used_at    TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_reset_token ON password_resets (token_hash);

-- ---------------------------------------------------------------------
-- MINISTRIES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ministries (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL UNIQUE,
    description TEXT,
    leader_id   INTEGER NULL REFERENCES members(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_ministries_updated_at
AFTER UPDATE ON ministries
BEGIN
    UPDATE ministries SET updated_at = datetime('now') WHERE id = NEW.id;
END;

CREATE TABLE IF NOT EXISTS ministry_members (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    ministry_id      INTEGER NOT NULL REFERENCES ministries(id) ON DELETE CASCADE,
    member_id        INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    role_in_ministry TEXT NOT NULL DEFAULT 'Member' CHECK (role_in_ministry IN ('Member','Leader','Assistant Leader')),
    joined_at        TEXT NOT NULL,
    UNIQUE (ministry_id, member_id)
);

-- ---------------------------------------------------------------------
-- EVENTS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    category    TEXT NOT NULL DEFAULT 'Other'
                CHECK (category IN ('Sunday Service','Youth Meeting','Choir Practice','Bible Study',
                                     'Prayer Meeting','Conference','Outreach','Other')),
    event_date  TEXT NOT NULL,
    event_time  TEXT,
    venue       TEXT,
    speaker     TEXT,
    description TEXT,
    image       TEXT,
    status      TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft','Published','Closed','Cancelled')),
    created_by  INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events (event_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON events (status);

CREATE TRIGGER IF NOT EXISTS trg_events_updated_at
AFTER UPDATE ON events
BEGIN
    UPDATE events SET updated_at = datetime('now') WHERE id = NEW.id;
END;

CREATE TABLE IF NOT EXISTS event_registrations (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id      INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    member_id     INTEGER NULL REFERENCES members(id) ON DELETE CASCADE,
    guest_name    TEXT,
    guest_email   TEXT,
    guest_phone   TEXT,
    status        TEXT NOT NULL DEFAULT 'Registered' CHECK (status IN ('Registered','Cancelled','Attended')),
    registered_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (event_id, member_id)
);

-- ---------------------------------------------------------------------
-- ATTENDANCE
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS attendance (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    member_id       INTEGER NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    event_id        INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    attendance_date TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'Present' CHECK (status IN ('Present','Absent','Late')),
    recorded_by     INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE (member_id, event_id, attendance_date)
);

CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance (attendance_date);

-- ---------------------------------------------------------------------
-- FINANCE
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS transactions (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    transaction_code TEXT NOT NULL UNIQUE,
    type             TEXT NOT NULL CHECK (type IN ('Income','Expense')),
    category         TEXT NOT NULL CHECK (category IN ('Tithe','Offering','Donation','Special Contribution',
                                                        'Utilities','Salaries','Maintenance','Outreach',
                                                        'Events','Equipment','Other')),
    member_id        INTEGER NULL REFERENCES members(id) ON DELETE SET NULL,
    amount           REAL NOT NULL CHECK (amount > 0),
    payment_method   TEXT NOT NULL CHECK (payment_method IN ('Cash','Bank Transfer','Mobile Money','Cheque','Card','Other')),
    transaction_date TEXT NOT NULL,
    description      TEXT,
    recorded_by      INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_txn_date ON transactions (transaction_date);
CREATE INDEX IF NOT EXISTS idx_txn_type_category ON transactions (type, category);

-- ---------------------------------------------------------------------
-- ONLINE DONATIONS (Paystack)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS donations (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    reference      TEXT NOT NULL UNIQUE,
    donor_name     TEXT NOT NULL,
    donor_email    TEXT NOT NULL,
    donor_phone    TEXT,
    amount         REAL NOT NULL CHECK (amount > 0),
    currency       TEXT NOT NULL DEFAULT 'ZAR',
    purpose        TEXT NOT NULL DEFAULT 'Donation' CHECK (purpose IN ('Tithe','Offering','Donation','Special Contribution')),
    status         TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending','Success','Failed')),
    transaction_id INTEGER NULL REFERENCES transactions(id) ON DELETE SET NULL,
    created_at     TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_donations_reference ON donations (reference);

-- ---------------------------------------------------------------------
-- ANNOUNCEMENTS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS announcements (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    title        TEXT NOT NULL,
    message      TEXT NOT NULL,
    audience     TEXT NOT NULL DEFAULT 'Public' CHECK (audience IN ('Public','Members','Ministry')),
    ministry_id  INTEGER NULL REFERENCES ministries(id) ON DELETE CASCADE,
    publish_date TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft','Scheduled','Published')),
    created_by   INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at   TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_ann_status ON announcements (status, publish_date);

CREATE TRIGGER IF NOT EXISTS trg_announcements_updated_at
AFTER UPDATE ON announcements
BEGIN
    UPDATE announcements SET updated_at = datetime('now') WHERE id = NEW.id;
END;

-- ---------------------------------------------------------------------
-- SERMONS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sermons (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT NOT NULL,
    preacher    TEXT NOT NULL,
    sermon_date TEXT NOT NULL,
    scripture   TEXT,
    description TEXT,
    audio_file  TEXT,
    video_file  TEXT,
    notes_file  TEXT,
    created_by  INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_sermon_date ON sermons (sermon_date);

-- ---------------------------------------------------------------------
-- GALLERY
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS gallery_albums (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    description TEXT,
    cover_image TEXT,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS gallery_media (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    album_id    INTEGER NOT NULL REFERENCES gallery_albums(id) ON DELETE CASCADE,
    file_path   TEXT NOT NULL,
    media_type  TEXT NOT NULL DEFAULT 'Photo' CHECK (media_type IN ('Photo','Video')),
    caption     TEXT,
    uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- CONTACT MESSAGES
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS contacts (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    phone       TEXT,
    subject     TEXT,
    message     TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New','Read','Replied')),
    received_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------------
-- SETTINGS
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
    setting_key   TEXT PRIMARY KEY,
    setting_value TEXT
);

-- =====================================================================
-- SEED DATA (idempotent)
-- =====================================================================

INSERT OR IGNORE INTO settings (setting_key, setting_value) VALUES
    ('church_name', 'The Peculiar Church'),
    ('church_address', ''),
    ('church_phone', ''),
    ('church_email', ''),
    ('service_times', 'Sunday 9:00 AM & 11:00 AM');
