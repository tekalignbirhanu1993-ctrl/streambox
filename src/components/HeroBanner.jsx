import React from "react";

export default function HeroBanner({ movie }) {
  return (
    <section
      className="hero-banner"
      style={{ "--hero-color": movie.color }}
      aria-labelledby="hero-title"
    >
      <div className="hero-copy">
        <span className="hero-eyebrow">STREAMBOX • FEATURED</span>
        <h1 id="hero-title">Stories worth staying in for.</h1>
        <p>
          Find your next favorite, explore a new genre, and keep your place
          whenever you watch.
        </p>
        <div className="hero-actions">
          <a className="hero-button" href="#trending">
            Explore titles <span aria-hidden="true">→</span>
          </a>
          <a className="hero-secondary" href="#demo-player">
            Watch demo
          </a>
        </div>
        <p className="hero-featured">
          Featured pick: <strong>{movie.title}</strong> · {movie.year}
        </p>
      </div>
      <div className="hero-art" aria-hidden="true">
        <span className="hero-art-label">{movie.genre}</span>
        <strong>{movie.title}</strong>
        <span className="hero-art-rating">★ {movie.rating}</span>
      </div>
    </section>
  );
}
