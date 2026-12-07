// ===== GENRES =====
let allGenres = [];
let genreRequestId = 0;

function updateGenreArrows() {
  const max = genreList.scrollWidth - genreList.clientWidth;
  genrePrev.disabled = genreList.scrollLeft <= 1;
  genreNext.disabled = genreList.scrollLeft >= max - 1;
}

function renderGenres() {
  genreList.innerHTML = allGenres
    .map((g) => `<button class="genre-chip" data-id="${g.id}">${escapeHTML(g.name)}</button>`)
    .join("");
  updateGenreArrows();
}

genrePrev.addEventListener("click", () => {
  genreList.scrollBy({ left: -(genreList.clientWidth + 10), behavior: "smooth" });
});

genreNext.addEventListener("click", () => {
  genreList.scrollBy({ left: genreList.clientWidth + 10, behavior: "smooth" });
});

genreList.addEventListener("scroll", updateGenreArrows, { passive: true });
window.addEventListener("resize", updateGenreArrows);

async function loadGenreMovies(genreId) {
  const requestId = ++genreRequestId;
  genreGrid.innerHTML = `<p class="grid-message">Loading...</p>`;

  try {
    const data = await tmdb("/discover/movie", {
      with_genres: genreId,
      sort_by: "popularity.desc",
      include_adult: false,
    });

    if (requestId !== genreRequestId) return;

    genreGrid.innerHTML = data.results.length
      ? data.results.slice(0, 6).map(createMovieCard).join("")
      : `<p class="grid-message">No movies found.</p>`;
  } catch (error) {
    if (requestId !== genreRequestId) return;
    console.error(error);
    genreGrid.innerHTML = `<p class="grid-message">Couldn't load movies.</p>`;
  }
}

async function loadGenres() {
  try {
    const data = await tmdb("/genre/movie/list");
    allGenres = data.genres;

    renderGenres();
    if (moviesLoaded) renderMoviesGenres();
    genreList.firstElementChild.classList.add("active");
    loadGenreMovies(allGenres[0].id);
  } catch (error) {
    console.error(error);
    genreList.innerHTML = `<p class="grid-message">Couldn't load genres.</p>`;
  }
}

genreList.addEventListener("click", (e) => {
  const chip = e.target.closest(".genre-chip");
  if (!chip) return;

  // clicking the active chip deselects it
  if (chip.classList.contains("active")) {
    chip.classList.remove("active");
    genreGrid.innerHTML = "";
    genreRequestId++;
    return;
  }

  genreList.querySelector(".active")?.classList.remove("active");
  chip.classList.add("active");
  loadGenreMovies(chip.dataset.id);
});
