// ===== LIVE-SEARCH =====
function createSearchItem(item) {
  const isTV = item.media_type === "tv";
  const title = escapeHTML(isTV ? item.name : item.title);
  const date = isTV ? item.first_air_date : item.release_date;
  const year = date ? date.slice(0, 4) : "—";
  const rating = item.vote_average ? item.vote_average.toFixed(1) : "—";

  const poster = item.poster_path
    ? `<img src="https://image.tmdb.org/t/p/w92${item.poster_path}" alt="" loading="lazy" onerror="this.remove()" />`
    : "";

  return `
    <div class="search-item" data-id="${item.id}" data-type="${isTV ? "tv" : "movie"}">
      <div class="search-item-poster">${poster}</div>
      <div class="search-item-info">
        <h4>${title}</h4>
        <p>${isTV ? "Series" : "Movie"} · ${year} · ★ ${rating}</p>
      </div>
    </div>
  `;
}

async function searchMovies(query) {
  const requestId = ++searchRequestId;
  searchResults.innerHTML = `<p class="search-message">Searching...</p>`;

  try {
    const data = await tmdb("/search/multi", { query, include_adult: false });

    // ignore stale responses if the user kept typing
    if (requestId !== searchRequestId) return;

    const results = data.results.filter(
      (r) => r.media_type === "movie" || r.media_type === "tv"
    );

    if (results.length === 0) {
      searchResults.innerHTML = `<p class="search-message">No results for "${escapeHTML(query)}"</p>`;
      return;
    }

    searchResults.innerHTML = results.slice(0, 8).map(createSearchItem).join("");
  } catch (error) {
    if (requestId !== searchRequestId) return;
    console.error(error);
    searchResults.innerHTML = `<p class="search-message">Something went wrong. Try again.</p>`;
  }
}

searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  const query = searchInput.value.trim();

  if (query.length < 2) {
    searchRequestId++;
    searchResults.innerHTML = "";
    searchHint.style.display = "";
    return;
  }

  searchHint.style.display = "none";
  searchTimer = setTimeout(() => searchMovies(query), 400);
});
