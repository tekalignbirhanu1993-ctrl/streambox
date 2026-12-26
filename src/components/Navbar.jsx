import React from "react";

const GENRES = ["All", "Sci-Fi", "Thriller", "Comedy", "Romance"];

export default function Navbar({
  selectedGenre,
  onSelectGenre,
  searchQuery,
  onSearchChange,
}) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <span className="brand">STREAMBOX</span>
        <nav className="genre-tabs" aria-label="Filter movies by genre">
          {GENRES.map((genre) => (
            <button
              key={genre}
              type="button"
              className={`genre-btn ${selectedGenre === genre ? "active" : ""}`}
              aria-pressed={selectedGenre === genre}
              onClick={() => onSelectGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </nav>
      </div>

      <label className="visually-hidden" htmlFor="movie-search">
        Search movie titles
      </label>
      <input
        id="movie-search"
        type="search"
        className="search-input"
        placeholder="Search titles..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />
    </header>
  );
}
