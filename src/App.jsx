import React, { useState, useEffect } from "react";
import { MOVIES_CATALOG, INITIAL_WATCH_HISTORY } from "./data/movies";
import {
  getContinueWatching,
  getRecommendedMovies,
  getTrendingMovies,
} from "./utils/recommendation";
import { AMHARIC_MUSIC_VIDEOS } from "./data/musicVideos";
import Navbar from "./components/Navbar";
import MovieRow from "./components/movieRow";
import MediaLinkRow from "./components/MediaLinkRow";
import DemoVideoPlayer from "./components/DemoVideoPlayer";
import HeroBanner from "./components/HeroBanner";
import {
  isValidProfileId,
  isValidWatchHistory,
  isValidWatchlist,
  readStoredValue,
  readStoredString,
  writeStoredValue,
} from "./utils/profileStorage";
import "./styles/App.css";

export default function App() {
  const [profileId] = useState(() => {
    const savedProfileId = readStoredString(
      globalThis,
      "streambox_profile_id",
      null,
      isValidProfileId
    );
    if (savedProfileId) {
      return savedProfileId;
    }

    const newProfileId = crypto.randomUUID();
    writeStoredValue(globalThis, "streambox_profile_id", newProfileId);
    return newProfileId;
  });
  const [movies, setMovies] = useState(MOVIES_CATALOG);
  const [catalogSource, setCatalogSource] = useState("connecting");
  const [profileStateLoaded, setProfileStateLoaded] = useState(false);
  const [savedStateStatus, setSavedStateStatus] = useState("loading");
  const [watchHistory, setWatchHistory] = useState(() =>
    readStoredValue(
      globalThis,
      "streambox_history",
      INITIAL_WATCH_HISTORY,
      isValidWatchHistory
    )
  );
  const [watchlist, setWatchlist] = useState(() =>
    readStoredValue(globalThis, "streambox_watchlist", [], isValidWatchlist)
  );
  const [selectedGenre, setSelectedGenre] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/movies", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Movie API returned HTTP ${response.status}`);
        }

        const catalog = await response.json();
        if (!Array.isArray(catalog)) {
          throw new TypeError("Movie API response must be an array.");
        }

        setMovies(catalog);
        setCatalogSource("database");
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Could not load the PostgreSQL movie catalog.", error);
        setCatalogSource("demo");
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfileState() {
      try {
        const response = await fetch(`/api/profiles/${profileId}/state`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Saved-state API returned HTTP ${response.status}`);
        }

        const savedState = await response.json();
        if (
          !savedState ||
          !isValidWatchHistory(savedState.watchHistory) ||
          !isValidWatchlist(savedState.watchlist)
        ) {
          throw new TypeError("Saved-state API returned invalid data.");
        }

        if (
          Object.keys(savedState.watchHistory).length > 0 ||
          savedState.watchlist.length > 0
        ) {
          setWatchHistory(savedState.watchHistory);
          setWatchlist(savedState.watchlist);
        }

        setProfileStateLoaded(true);
        setSavedStateStatus("saved");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Could not load saved data from PostgreSQL.", error);
        setSavedStateStatus("local");
      }
    }

    loadProfileState();
    return () => controller.abort();
  }, [profileId]);

  useEffect(() => {
    writeStoredValue(globalThis, "streambox_history", watchHistory);
  }, [watchHistory]);

  useEffect(() => {
    writeStoredValue(globalThis, "streambox_watchlist", watchlist);
  }, [watchlist]);

  useEffect(() => {
    if (!profileStateLoaded) {
      return undefined;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(async () => {
      setSavedStateStatus("saving");
      try {
        const response = await fetch(`/api/profiles/${profileId}/state`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ watchHistory, watchlist }),
          signal: controller.signal,
        });
        if (!response.ok) {
          const result = await response.json();
          throw new Error(
            result.error || `Saved-state API returned HTTP ${response.status}`
          );
        }

        setSavedStateStatus("saved");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Could not save data to PostgreSQL.", error);
        setSavedStateStatus("local");
      }
    }, 300);

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [profileId, profileStateLoaded, watchHistory, watchlist]);

  const handleWatch = (movieId) => {
    setWatchHistory((prev) => {
      const current = prev[movieId] || 0;
      const nextProgress = current >= 100 ? 25 : Math.min(current + 25, 100);
      return { ...prev, [movieId]: nextProgress };
    });
  };

  const handleReset = (movieId) => {
    setWatchHistory((prev) => {
      const updated = { ...prev };
      delete updated[movieId];
      return updated;
    });
  };

  const handleToggleWatchlist = (movieId) => {
    setWatchlist((previous) =>
      previous.includes(movieId)
        ? previous.filter((id) => id !== movieId)
        : [...previous, movieId]
    );
  };

  const continueWatchingList = getContinueWatching(movies, watchHistory);
  const recommendedList = getRecommendedMovies(
    movies,
    watchHistory,
    selectedGenre,
    searchQuery
  );
  const trendingList = getTrendingMovies(movies);
  const featuredEnglishMovies = movies.filter((movie) => movie.featured);
  const watchlistMovies = movies.filter((movie) =>
    watchlist.includes(movie.id)
  );
  const heroMovie =
    featuredEnglishMovies[0] || movies[0] || MOVIES_CATALOG[0];

  return (
    <div className="app">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Navbar
        selectedGenre={selectedGenre}
        onSelectGenre={setSelectedGenre}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="content" id="main-content">
        <p className="catalog-status" role="status">
          {catalogSource === "database"
            ? "Movie catalog connected to PostgreSQL."
            : catalogSource === "demo"
              ? "PostgreSQL is not connected; showing the sample catalog."
              : "Connecting to the movie catalog…"}
        </p>
        <p className="catalog-status" role="status">
          {savedStateStatus === "saved"
            ? "Watch progress and My List are saved to PostgreSQL."
            : savedStateStatus === "saving"
              ? "Saving your watch progress and My List…"
              : savedStateStatus === "local"
                ? "Could not reach PostgreSQL saved data; changes remain in this browser."
                : "Loading saved watch progress and My List…"}
        </p>

        <HeroBanner movie={heroMovie} />

        <MovieRow
          title="My List"
          id="my-list"
          movies={watchlistMovies}
          watchHistory={watchHistory}
          watchlist={watchlist}
          onWatch={handleWatch}
          onReset={handleReset}
          onToggleWatchlist={handleToggleWatchlist}
          emptyMessage="Save movies with the heart button and they’ll show up here."
        />

        <MovieRow
          title="Continue Watching"
          id="continue-watching"
          movies={continueWatchingList}
          watchHistory={watchHistory}
          watchlist={watchlist}
          onWatch={handleWatch}
          onReset={handleReset}
          onToggleWatchlist={handleToggleWatchlist}
          emptyMessage="No movies in progress. Click Play on any title below!"
        />

        <MovieRow
          title={
            selectedGenre === "All"
              ? "Recommended For You"
              : `Top Picks in ${selectedGenre}`
          }
          id="recommended"
          movies={recommendedList}
          watchHistory={watchHistory}
          watchlist={watchlist}
          onWatch={handleWatch}
          onReset={handleReset}
          onToggleWatchlist={handleToggleWatchlist}
          emptyMessage="No matching unwatched titles found."
        />

        <MovieRow
          title="Trending Now"
          movies={trendingList}
          watchHistory={watchHistory}
          watchlist={watchlist}
          onWatch={handleWatch}
          onReset={handleReset}
          onToggleWatchlist={handleToggleWatchlist}
          emptyMessage=""
          id="trending"
        />

        <DemoVideoPlayer />

        <MediaLinkRow
          items={AMHARIC_MUSIC_VIDEOS}
          title="Amharic Music Videos"
          label="AMHARIC MUSIC"
          searchSuffix="official music video"
          actionLabel="Find official video"
        />
        <MediaLinkRow
          items={featuredEnglishMovies}
          title="Popular American Movies"
          label="AMERICAN MOVIE"
          searchSuffix="official trailer"
          actionLabel="Find official trailer"
        />
      </main>
    </div>
  );
}
