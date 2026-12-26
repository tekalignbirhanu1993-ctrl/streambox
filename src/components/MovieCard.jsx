import React from "react";

export default function MovieCard({
  movie,
  progress = 0,
  isInWatchlist = false,
  onWatch,
  onReset,
  onToggleWatchlist,
}) {
  const isStarted = progress > 0 && progress < 100;
  const isFinished = progress >= 100;

  return (
    <div className="movie-card">
      <div
        className="poster"
        style={{
          background: `linear-gradient(135deg, ${movie.color}, #111)`,
        }}
      >
        <span className="badge">{movie.genre}</span>
        <span className="rating">★ {movie.rating}</span>
        <h3 className="poster-title">{movie.title}</h3>
      </div>

      <div className="card-body">
        <p className="meta">
          {movie.year} • {movie.duration}
        </p>

        {movie.subtitles && (
          <p className="subtitle-label">{movie.subtitles}</p>
        )}

        {isStarted && (
          <div className="progress-wrapper">
            <div
              className="progress-track"
              role="progressbar"
              aria-label={`${movie.title} watch progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
            >
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="progress-text">{progress}% watched</span>
          </div>
        )}

        <div className="card-actions">
          <button
            className="btn-play"
            type="button"
            aria-label={`${isFinished ? "Watch again" : isStarted ? "Resume" : "Play"} ${movie.title}`}
            onClick={() => onWatch(movie.id)}
          >
            {isFinished
              ? "Watch Again"
              : isStarted
              ? "Resume (+25%)"
              : "▶ Play"}
          </button>

          <button
            className={`btn-list ${isInWatchlist ? "saved" : ""}`}
            type="button"
            aria-label={
              isInWatchlist
                ? `Remove ${movie.title} from My List`
                : `Add ${movie.title} to My List`
            }
            aria-pressed={isInWatchlist}
            onClick={() => onToggleWatchlist(movie.id)}
          >
            {isInWatchlist ? "♥" : "♡"}
          </button>

          {progress > 0 && (
            <button
              className="btn-reset"
              type="button"
              aria-label={`Remove ${movie.title} from watch history`}
              onClick={() => onReset(movie.id)}
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
