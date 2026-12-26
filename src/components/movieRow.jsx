import React from "react";
import MovieCard from "./MovieCard";

export default function MovieRow({
  title,
  movies,
  watchHistory,
  watchlist,
  onWatch,
  onReset,
  onToggleWatchlist,
  emptyMessage,
  id,
}) {
  return (
    <section className="movie-row" id={id} aria-labelledby={`${id}-heading`}>
      <h2 className="row-title" id={`${id}-heading`}>
        {title}
      </h2>

      {movies.length === 0 ? (
        <p className="empty-text">{emptyMessage}</p>
      ) : (
        <div className="row-cards">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              progress={watchHistory[movie.id] || 0}
              isInWatchlist={watchlist.includes(movie.id)}
              onWatch={onWatch}
              onReset={onReset}
              onToggleWatchlist={onToggleWatchlist}
            />
          ))}
        </div>
      )}
    </section>
  );
}
