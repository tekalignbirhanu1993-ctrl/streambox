CREATE TABLE IF NOT EXISTS movies (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  genre TEXT NOT NULL,
  rating NUMERIC(3, 1) NOT NULL CHECK (rating >= 0 AND rating <= 10),
  release_year INTEGER NOT NULL,
  duration TEXT NOT NULL,
  color TEXT NOT NULL,
  subtitles TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profile_movie_state (
  profile_id UUID NOT NULL,
  movie_id INTEGER NOT NULL REFERENCES movies(id) ON DELETE CASCADE,
  progress_percent INTEGER CHECK (
    progress_percent IS NULL OR progress_percent BETWEEN 0 AND 100
  ),
  watchlisted BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (profile_id, movie_id),
  CHECK (progress_percent IS NOT NULL OR watchlisted = TRUE)
);
