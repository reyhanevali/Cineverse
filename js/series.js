// ===== SERIES =====
const seriesView = document.getElementById("seriesView");
const seriesGrid = document.getElementById("seriesGrid");
const seriesGenres = document.getElementById("seriesGenres");
const seriesSort = document.getElementById("seriesSort");
const seriesCountry = document.getElementById("seriesCountry");
const sgPrev = document.getElementById("sgPrev");
const sgNext = document.getElementById("sgNext");

let tvGenreList = [];
let seriesGenre = "";
let seriesPage = 1;
let seriesRequestId = 0;
let seriesLoaded = false;

const SERIES_MORE_CELL = `
  <div class="more-cell">
    <button class="more-btn" id="seriesMore" type="button">
      <i class="fa-solid fa-ellipsis"></i> more
    </button>
  </div>`;

const normalizeTV = (s) => ({
  ...s,
  title: s.name,
  release_date: s.first_air_date,
  kind: "tv",
});

function updateSeriesArrows() {
  const max = seriesGenres.scrollWidth - seriesGenres.clientWidth;
  sgPrev.disabled = seriesGenres.scrollLeft <= 1;
  sgNext.disabled = seriesGenres.scrollLeft >= max - 1;
}

function renderSeriesGenres() {
  const chips = [{ id: "", name: "All" }, ...tvGenreList];
  seriesGenres.innerHTML = chips
    .map(
      (g) =>
        `<button class="genre-chip ${String(g.id) === seriesGenre ? "active" : ""}" data-id="${g.id}">${escapeHTML(g.name)}</button>`
    )
    .join("");
  updateSeriesArrows();
}

sgPrev.addEventListener("click", () =>
  seriesGenres.scrollBy({ left: -(seriesGenres.clientWidth + 10), behavior: "smooth" })
);
sgNext.addEventListener("click", () =>
  seriesGenres.scrollBy({ left: seriesGenres.clientWidth + 10, behavior: "smooth" })
);
seriesGenres.addEventListener("scroll", updateSeriesArrows, { passive: true });
window.addEventListener("resize", updateSeriesArrows);

async function loadSeries(reset = false) {
  const requestId = ++seriesRequestId;

  if (reset) {
    seriesPage = 1;
    seriesGrid.innerHTML = `<p class="grid-message">Loading...</p>`;
  }

  const params = {
    sort_by: seriesSort.value,
    include_adult: false,
    page: seriesPage,
  };
  if (seriesGenre) params.with_genres = seriesGenre;
  if (seriesCountry.value) params.with_origin_country = seriesCountry.value;

  if (seriesSort.value === "vote_average.desc") {
    params["vote_count.gte"] = seriesCountry.value ? 50 : 200;
  }
  if (seriesSort.value === "first_air_date.desc") {
    params["first_air_date.lte"] = new Date().toISOString().slice(0, 10);
    params["vote_count.gte"] = 10;
  }

  try {
    const data = await tmdb("/discover/tv", params);
    if (requestId !== seriesRequestId) return;

    seriesGrid.querySelector(".more-cell")?.remove();

    if (reset && !data.results.length) {
      seriesGrid.innerHTML = `<p class="grid-message">No series found.</p>`;
      return;
    }

    const html = data.results.map(normalizeTV).map(createMovieCard).join("");
    if (reset) seriesGrid.innerHTML = html;
    else seriesGrid.insertAdjacentHTML("beforeend", html);

    if (seriesPage < data.total_pages) {
      seriesGrid.insertAdjacentHTML("beforeend", SERIES_MORE_CELL);
    }
    seriesPage++;
  } catch (error) {
    if (requestId !== seriesRequestId) return;
    console.error(error);
    if (reset) seriesGrid.innerHTML = `<p class="grid-message">Couldn't load series.</p>`;
  }
}

async function showSeries() {
  hideMovies();
  content.classList.add("show-series");
  seriesView.classList.add("active");
  content.scrollTo({ top: 0 });

  if (!seriesLoaded) {
    seriesLoaded = true;
    try {
      const data = await tmdb("/genre/tv/list");
      tvGenreList = data.genres;
    } catch (e) {
      console.error(e);
    }
    renderSeriesGenres();
    loadSeries(true);
  } else {
    renderSeriesGenres();
  }
}

function hideSeries() {
  content.classList.remove("show-series");
  seriesView.classList.remove("active");
}

document.getElementById("seriesLink").addEventListener("click", (e) => {
  e.preventDefault();
  showSeries();
});
document.getElementById("seriesBack").addEventListener("click", hideSeries);

seriesGenres.addEventListener("click", (e) => {
  const chip = e.target.closest(".genre-chip");
  if (!chip) return;
  seriesGenre = chip.dataset.id;
  renderSeriesGenres();
  loadSeries(true);
});

seriesSort.addEventListener("change", () => loadSeries(true));
seriesCountry.addEventListener("change", () => loadSeries(true));

seriesGrid.addEventListener("click", (e) => {
  if (e.target.closest("#seriesMore")) return loadSeries(false);
  const card = e.target.closest(".movie-card");
  if (card) openDetails(card.dataset.id, card.dataset.type);
});

navLinks.forEach((link) => {
  if (link.id !== "seriesLink") link.addEventListener("click", hideSeries);
});
