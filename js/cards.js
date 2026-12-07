// ===== CARDS =====
function createMovieCard(movie) {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  const title = escapeHTML(movie.title);

  const poster = movie.poster_path
    ? `<img src="${IMG_URL}${movie.poster_path}" alt="${title}" loading="lazy" onerror="this.remove()" />`
    : "";

  return `
  <article class="movie-card" data-id="${movie.id}" data-type="${movie.kind || "movie"}">
      <div class="card-poster">
        ${poster}
        <div class="card-rating">★ ${rating}</div>
      </div>
      <div class="card-info">
        <h3>${title}</h3>
        <p>${year}</p>
      </div>
    </article>
  `;
}

async function loadTrendingMovies() {
  movieGrid.innerHTML = `<p class="grid-message">Loading...</p>`;

  try {
    const data = await tmdb("/trending/movie/week");
    movieGrid.innerHTML = data.results.slice(0, 6).map(createMovieCard).join("");
  } catch (error) {
    console.error(error);
    movieGrid.innerHTML = `<p class="grid-message">Couldn't load movies. Please try again.</p>`;
  }
}
