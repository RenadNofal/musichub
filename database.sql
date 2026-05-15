-- MusicHub Database Schema
-- Run this in your Supabase SQL Editor (https://app.supabase.com)

-- ── Tables ─────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS favorites (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  track_id    BIGINT      NOT NULL,
  title       TEXT        NOT NULL,
  artist      TEXT        NOT NULL,
  album_art   TEXT,
  preview_url TEXT,
  duration    INTEGER     DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playlists (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name        TEXT        NOT NULL,
  description TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS playlist_tracks (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
  track_id    BIGINT NOT NULL,
  title       TEXT   NOT NULL,
  artist      TEXT   NOT NULL,
  album_art   TEXT,
  preview_url TEXT,
  duration    INTEGER DEFAULT 0,
  added_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Row Level Security (allow all for anonymous use) ────────

ALTER TABLE favorites        ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlists        ENABLE ROW LEVEL SECURITY;
ALTER TABLE playlist_tracks  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow all on favorites"
  ON favorites FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "allow all on playlists"
  ON playlists FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "allow all on playlist_tracks"
  ON playlist_tracks FOR ALL USING (true) WITH CHECK (true);

-- ── Seed Data ───────────────────────────────────────────────

INSERT INTO playlists (id, name, description) VALUES
  ('00000000-0000-0000-0000-000000000001', 'My Favorites Mix', 'Best songs I have discovered'),
  ('00000000-0000-0000-0000-000000000002', 'Chill Vibes', 'Relaxing tracks for studying');

-- Seed playlist tracks using real Deezer track IDs
INSERT INTO playlist_tracks (playlist_id, track_id, title, artist, album_art, preview_url, duration)
VALUES
  (
    '00000000-0000-0000-0000-000000000001',
    3135556,
    'Harder Better Faster Stronger',
    'Daft Punk',
    'https://e-cdns-images.dzcdn.net/images/cover/2e018122cb56986277102d2041a592c8/250x250-000000-80-0-0.jpg',
    'https://cdns-preview-d.dzcdn.net/stream/c-deda7fa9316d9e9e880d2c6207e92260-8.mp3',
    224
  ),
  (
    '00000000-0000-0000-0000-000000000001',
    916424,
    'Around the World',
    'Daft Punk',
    'https://e-cdns-images.dzcdn.net/images/cover/2e018122cb56986277102d2041a592c8/250x250-000000-80-0-0.jpg',
    'https://cdns-preview-e.dzcdn.net/stream/c-e77d23e0c8b4b8b9b9b8b9b8b9b8b9b8-5.mp3',
    428
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    1109731,
    'Get Lucky',
    'Daft Punk',
    'https://e-cdns-images.dzcdn.net/images/cover/2e018122cb56986277102d2041a592c8/250x250-000000-80-0-0.jpg',
    '',
    369
  );
