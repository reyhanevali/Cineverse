// ===== MOVIES =====
const moviesCountry = document.getElementById("moviesCountry")
const moviesView = document.getElementById("moviesView");
const moviesGrid = document.getElementById("moviesGrid");
const moviesGenres = document.getElementById("moviesGenres");
const moviesSort = document.getElementById("moviesSort");
const mgPrev = document.getElementById("mgPrev");
const mgNext = document.getElementById("mgNext");

let moviesGenre = "";
let moviesPage = 1;
let moviesRequestId = 0;
let moviesLoaded = false;

const MORE_CELL = `
  <div class="more-cell">
    <button class="more-btn" id="moviesMore" type="button">
      <i class="fa-solid fa-ellipsis"></i> more
    </button>
  </div>`;

function updateMoviesArrows() {
  const max = moviesGenres.scrollWidth - moviesGenres.clientWidth;
  mgPrev.disabled = moviesGenres.scrollLeft <= 1;
  mgNext.disabled = moviesGenres.scrollLeft >= max - 1;
}

function renderMoviesGenres() {
  const chips = [{ id: "", name: "All" }, ...allGenres];
  moviesGenres.innerHTML = chips
    .map(
      (g) =>
        `<button class="genre-chip ${String(g.id) === moviesGenre ? "active" : ""}" data-id="${g.id}">${escapeHTML(g.name)}</button>`
    )
    .join("");
  updateMoviesArrows();
}

mgPrev.addEventListener("click", () =>
  moviesGenres.scrollBy({ left: -(moviesGenres.clientWidth + 10), behavior: "smooth" })
);
mgNext.addEventListener("click", () =>
  moviesGenres.scrollBy({ left: moviesGenres.clientWidth + 10, behavior: "smooth" })
);
moviesGenres.addEventListener("scroll", updateMoviesArrows, { passive: true });
window.addEventListener("resize", updateMoviesArrows);

async function loadMovies(reset = false) {
  const requestId = ++moviesRequestId;

  if (reset) {
    moviesPage = 1;
    moviesGrid.innerHTML = `<p class="grid-message">Loading...</p>`;
  }

  const params = {
    sort_by: moviesSort.value,
    include_adult: false,
    page: moviesPage,
  };
  if (moviesGenre) params.with_genres = moviesGenre;
  if (moviesCountry.value) params.with_origin_country = moviesCountry.value;
  if (moviesSort.value === "vote_average.desc") params["vote_count.gte"] = 500;
  if (moviesSort.value === "primary_release_date.desc") {
    params["primary_release_date.lte"] = new Date().toISOString().slice(0, 10);
    params["vote_count.gte"] = 20;
  }

  try {
    const data = await tmdb("/discover/movie", params);
    if (requestId !== moviesRequestId) return;

    moviesGrid.querySelector(".more-cell")?.remove();

    if (reset && !data.results.length) {
      moviesGrid.innerHTML = `<p class="grid-message">No movies found.</p>`;
      return;
    }

    const html = data.results.map(createMovieCard).join("");
    if (reset) moviesGrid.innerHTML = html;
    else moviesGrid.insertAdjacentHTML("beforeend", html);

    if (moviesPage < data.total_pages) {
      moviesGrid.insertAdjacentHTML("beforeend", MORE_CELL);
    }
    moviesPage++;
  } catch (error) {
    if (requestId !== moviesRequestId) return;
    console.error(error);
    if (reset) moviesGrid.innerHTML = `<p class="grid-message">Couldn't load movies.</p>`;
  }
}

function showMovies() {
  content.classList.add("show-movies");
  moviesView.classList.add("active");
  content.scrollTo({ top: 0 });

  renderMoviesGenres();
  if (!moviesLoaded) {
    moviesLoaded = true;
    loadMovies(true);
  }
}

function hideMovies() {
  content.classList.remove("show-movies");
  moviesView.classList.remove("active");
}

document.getElementById("moviesLink").addEventListener("click", (e) => {
  e.preventDefault();
  showMovies();
});
document.getElementById("moviesBack").addEventListener("click", hideMovies);

moviesGenres.addEventListener("click", (e) => {
  const chip = e.target.closest(".genre-chip");
  if (!chip) return;
  moviesGenre = chip.dataset.id;
  renderMoviesGenres();
  loadMovies(true);
});

moviesSort.addEventListener("change", () => loadMovies(true));
moviesCountry.addEventListener("change", () => loadMovies(true));
moviesGrid.addEventListener("click", (e) => {
  if (e.target.closest("#moviesMore")) return loadMovies(false);
  const card = e.target.closest(".movie-card");
  if (card) openDetails(card.dataset.id, card.dataset.type);
});

navLinks.forEach((link) => {
  if (link.id !== "moviesLink") link.addEventListener("click", hideMovies);
});
