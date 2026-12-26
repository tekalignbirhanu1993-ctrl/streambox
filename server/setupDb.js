import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { MOVIES_CATALOG } from "../src/data/movies.js";

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error(
    "DATABASE_URL is missing. Copy .env.example to .env and set your PostgreSQL password."
  );
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl });

try {
  const schema = await readFile(
    new URL("./schema.sql", import.meta.url),
    "utf8"
  );
  await pool.query(schema);

  const insertMovie = `
    INSERT INTO movies
      (id, title, genre, rating, release_year, duration, color, subtitles, featured)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    ON CONFLICT (id) DO UPDATE SET
      title = EXCLUDED.title,
      genre = EXCLUDED.genre,
      rating = EXCLUDED.rating,
      release_year = EXCLUDED.release_year,
      duration = EXCLUDED.duration,
      color = EXCLUDED.color,
      subtitles = EXCLUDED.subtitles,
      featured = EXCLUDED.featured
  `;

  for (const movie of MOVIES_CATALOG) {
    await pool.query(insertMovie, [
      movie.id,
      movie.title,
      movie.genre,
      movie.rating,
      movie.year,
      movie.duration,
      movie.color,
      movie.subtitles || null,
      Boolean(movie.featured),
    ]);
  }

  console.log(`Database setup complete. Seeded ${MOVIES_CATALOG.length} movies.`);
} catch (error) {
  console.error("Database setup failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
