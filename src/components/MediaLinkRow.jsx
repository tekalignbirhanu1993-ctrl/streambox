import React from "react";

export default function MediaLinkRow({
  items,
  title,
  label,
  searchSuffix,
  actionLabel,
}) {
  return (
    <section className="music-video-row">
      <h2 className="row-title">{title}</h2>
      <div className="row-cards">
        {items.map((item) => {
          const searchUrl = new URL("https://www.youtube.com/results");
          searchUrl.searchParams.set(
            "search_query",
            `${item.artist || ""} ${item.title} ${searchSuffix}`.trim()
          );

          return (
            <article className="music-video-card" key={item.id}>
              <div
                className="music-video-art"
                style={{
                  background: `linear-gradient(135deg, ${item.color}, #111)`,
                }}
              >
                <span className="music-video-label">{label}</span>
                <h3>{item.title}</h3>
              </div>
              <div className="music-video-info">
                <p className="music-video-artist">
                  {item.artist || `${item.year} • ${item.genre}`}
                </p>
                {item.subtitles && (
                  <p className="subtitle-label">{item.subtitles}</p>
                )}
                <a
                  className="music-video-link"
                  href={searchUrl.toString()}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {actionLabel}
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
