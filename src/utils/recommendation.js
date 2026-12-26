export function getContinueWatching(movies, watchHistory) {
  return movies.filter((movie) => {
    const progress = watchHistory[movie.id] || 0;
    return progress > 0 && progress < 100;
  });
}

export function getRecommendedMovies(movies, watchHistory, selectedGenre, searchQuery) {
  return movies
    .filter((movie) => {
      const isUnwatched = !watchHistory[movie.id];
      const matchesGenre = selectedGenre === "All" || movie.genre === selectedGenre;
      const matchesSearch = movie.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());

      return isUnwatched && matchesGenre && matchesSearch;
    })
    .sort((a, b) => b.rating - a.rating);
}

export function getTrendingMovies(movies) {
  return [...movies].sort((a, b) => b.rating - a.rating).slice(0, 4);
}
