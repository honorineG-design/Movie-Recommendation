const MOVIE = {
  getAll() { return MODEL_DATA.movies; },
  getById(id) { return MODEL_DATA.movies.find(m => m.id === id); },
  search(query) {
    const q = query.toLowerCase();
    return MODEL_DATA.movies.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.genres.some(g => g.toLowerCase().includes(q)) ||
      m.description.toLowerCase().includes(q)
    );
  },
  getRecommendations(movieId, count = 10) {
    const movie = this.getById(movieId);
    if (!movie) return [];
    const rec = MODEL_DATA.recommendations[movieId];
    return rec.indices.slice(0, count).map((idx, i) => ({
      movie: MODEL_DATA.movies[idx],
      score: rec.scores[i]
    }));
  },
  getPersonalized(favoriteIds, count = 12) {
    if (!favoriteIds.length) return [];
    const scores = {};
    for (const fid of favoriteIds) {
      const recs = this.getRecommendations(fid, 20);
      for (const r of recs) {
        if (!favoriteIds.includes(r.movie.id)) {
          scores[r.movie.id] = (scores[r.movie.id] || 0) + r.score;
        }
      }
    }
    const maxScore = Math.max(...Object.values(scores), 1);
    return Object.entries(scores)
      .sort((a, b) => b[1] - a[1])
      .slice(0, count)
      .map(([id]) => MODEL_DATA.movies[parseInt(id)]);
  },
  getByGenre(genre, count = 20) {
    return MODEL_DATA.movies.filter(m => m.genres.includes(genre)).slice(0, count);
  },
  getTopRated(count = 20) {
    return [...MODEL_DATA.movies].sort((a, b) => b.rating - a.rating).slice(0, count);
  },
  renderMovieCard(movie) {
    const genreColors = ['#f85149','#d29922','#3fb950','#58a6ff','#bc8cff','#f0883e','#79c0ff','#ff7b72','#a5d6ff','#c9d1d9','#ffa198','#ffc680','#7ee787','#d2a8ff','#ffa657','#ff7b72','#e3b341','#ffc680'];
    return `<div class="movie-card" onclick="window.location.href='movies.html?id=${movie.id}'"><div class="mc-title">${movie.title}</div><div class="mc-year">${movie.year}</div><div class="mc-genres">${movie.genres.map((g, i) => `<span class="mc-genre" style="background:${genreColors[i % genreColors.length]}22;color:${genreColors[i % genreColors.length]};border:1px solid ${genreColors[i % genreColors.length]};">${g}</span>`).join('')}</div><div class="mc-rating">&#x2B50; ${movie.rating}</div><div class="mc-desc">${movie.description.slice(0, 80)}${movie.description.length > 80 ? '...' : ''}</div></div>`;
  }
};
