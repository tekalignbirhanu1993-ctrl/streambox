import "dotenv/config";
import express from "express";
import pg from "pg";

const { Pool } = pg;
const port = Number(process.env.API_PORT || 3001);

if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is missing. Copy .env.example to .env and set your PostgreSQL password."
  );
  process.exit(1);
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = express();
const profileIdPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

app.disable("x-powered-by");
app.use(express.json({ limit: "16kb" }));

function isValidProfileId(profileId) {
  return profileIdPattern.test(profileId);
}

app.get("/api/health", async (_request, response) => {
  try {
    await pool.query("SELECT 1");
    response.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("PostgreSQL health check failed:", error.message);
    response.status(503).json({ error: "PostgreSQL is unavailable." });
  }
});

app.get("/api/movies", async (_request, response) => {
  try {
    const result = await pool.query(`
      SELECT
        id,
        title,
        genre,
        rating,
        release_year AS year,
        duration,
        color,
        subtitles,
        featured
      FROM movies
      ORDER BY rating DESC, title ASC
    `);

    response.json(
      result.rows.map((movie) => ({
        ...movie,
        rating: Number(movie.rating),
      }))
    );
  } catch (error) {
    console.error("Could not load movies from PostgreSQL:", error.message);
    response.status(500).json({
      error: "Could not load movies. Run npm run db:setup and check PostgreSQL.",
    });
  }
});

app.get("/api/profiles/:profileId/state", async (request, response) => {
  const { profileId } = request.params;
  if (!isValidProfileId(profileId)) {
    response.status(400).json({ error: "Invalid profile ID." });
    return;
  }

  try {
    const result = await pool.query(
      `SELECT movie_id, progress_percent, watchlisted
       FROM profile_movie_state
       WHERE profile_id = $1`,
      [profileId]
    );

    const watchHistory = {};
    const watchlist = [];
    for (const row of result.rows) {
      if (row.progress_percent !== null) {
        watchHistory[row.movie_id] = row.progress_percent;
      }
      if (row.watchlisted) {
        watchlist.push(row.movie_id);
      }
    }

    response.json({ watchHistory, watchlist });
  } catch (error) {
    console.error("Could not load profile state:", error.message);
    response.status(500).json({
      error: "Could not load saved data. Check the profile_movie_state table.",
    });
  }
});

app.put("/api/profiles/:profileId/state", async (request, response) => {
  const { profileId } = request.params;
  const { watchHistory, watchlist } = request.body || {};

  if (!isValidProfileId(profileId)) {
    response.status(400).json({ error: "Invalid profile ID." });
    return;
  }

  if (
    !watchHistory ||
    typeof watchHistory !== "object" ||
    Array.isArray(watchHistory) ||
    !Array.isArray(watchlist)
  ) {
    response.status(400).json({ error: "Invalid saved-state data." });
    return;
  }

  const historyEntries = Object.entries(watchHistory);
  const validHistory = historyEntries.every(([movieId, progress]) =>
    /^[1-9]\d*$/.test(movieId) &&
    Number.isSafeInteger(progress) &&
    progress >= 0 &&
    progress <= 100
  );
  const validWatchlist = watchlist.every(
    (movieId) => Number.isSafeInteger(movieId) && movieId > 0
  );

  if (!validHistory || !validWatchlist) {
    response.status(400).json({ error: "Invalid movie IDs or progress values." });
    return;
  }

  const stateByMovie = new Map(
    historyEntries.map(([movieId, progress]) => [
      Number(movieId),
      { progress, watchlisted: false },
    ])
  );

  for (const movieId of watchlist) {
    const state = stateByMovie.get(movieId) || {
      progress: null,
      watchlisted: false,
    };
    state.watchlisted = true;
    stateByMovie.set(movieId, state);
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "DELETE FROM profile_movie_state WHERE profile_id = $1",
      [profileId]
    );

    for (const [movieId, state] of stateByMovie) {
      await client.query(
        `INSERT INTO profile_movie_state
          (profile_id, movie_id, progress_percent, watchlisted)
         VALUES ($1, $2, $3, $4)`,
        [profileId, movieId, state.progress, state.watchlisted]
      );
    }

    await client.query("COMMIT");
    response.json({ saved: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Could not save profile state:", error.message);
    response.status(error.code === "23503" ? 400 : 500).json({
      error:
        error.code === "23503"
          ? "Saved data contains an unknown movie."
          : "Could not save data. Check the profile_movie_state table.",
    });
  } finally {
    client.release();
  }
});

const server = app.listen(port, "127.0.0.1", () => {
  console.log(`StreamBox API listening at http://127.0.0.1:${port}`);
});

async function shutdown() {
  server.close();
  await pool.end();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
