// ===== TRENDING-VIEW =====

const trendingView = document.getElementById("trendingView");
const trendingGrid = document.getElementById("trendingGrid");
const trendingGenres = document.getElementById("trendingGenres");
const trendingMoreLink = document.getElementById("trendingMore");

let trendingGenreList = [];
let trendingGenre = "";
let trendingPage = 1;
let trendingRequestId = 0;
const TRENDING_MAX_PAGES = 50;
const updateTrendingArrows = bindArrows(
  trendingGenres,
  document.getElementById("tgPrev"),
  document.getElementById("tgNext")
);

function renderTrendingGenres() {
  trendingGenres.innerHTML = chipsHTML([{ id: "", name: "All" }, ...trendingGenreList], trendingGenre);
  updateTrendingArrows();
}

async function ensureTrendingGenres() {
  if (trendingGenreList.length) return;
  let tv = [];
  try { tv = (await tmdb("/genre/tv/list")).genres; } catch (e) { console.error(e); }
  const map = new Map();
  [...allGenres, ...tv].forEach((g) => map.set(g.name, [...(map.get(g.name) || []), g.id]));
  trendingGenreList = [...map].map(([name, ids]) => ({ id: ids.join(","), name }));
}

async function loadTrending(reset = false) {
  const requestId = ++trendingRequestId;
  if (reset) {
    trendingPage = 1;
    trendingGrid.innerHTML = `<p class="grid-message">Loading...</p>`;
  }
  const ids = trendingGenre ? trendingGenre.split(",").map(Number) : null;

  try {
    let items = [], total = 1, tries = 0;
    do {
      const data = await tmdb("/trending/all/week", { page: trendingPage });
      if (requestId !== trendingRequestId) return;
      total = data.total_pages;
      trendingPage++;
      tries++;
      let batch = data.results
        .filter((x) => x.media_type === "movie" || x.media_type === "tv")
        .map((x) => (x.media_type === "tv" ? normalizeTV(x) : x));
      if (ids) batch = batch.filter((x) => (x.genre_ids || []).some((g) => ids.includes(g)));
      items = items.concat(batch);
    } while (ids && items.length < 8 && trendingPage <= Math.min(total, TRENDING_MAX_PAGES) && tries < 5);

    trendingGrid.querySelector(".more-cell")?.remove();
    if (reset && !items.length) {
      trendingGrid.innerHTML = `<p class="grid-message">Nothing found.</p>`;
      return;
    }
    const html = items.map(createMovieCard).join("");
    if (reset) trendingGrid.innerHTML = html;
    else trendingGrid.insertAdjacentHTML("beforeend", html);
    if (trendingPage <= Math.min(total, TRENDING_MAX_PAGES)) {
      trendingGrid.insertAdjacentHTML("beforeend", moreCellHTML("trendingMoreBtn"));
    }
  } catch (error) {
    if (requestId !== trendingRequestId) return;
    console.error(error);
    if (reset) trendingGrid.innerHTML = `<p class="grid-message">Couldn't load trending.</p>`;
  }
}

async function showTrending() {
  content.classList.add("show-trending");
  trendingView.classList.add("active");
  content.scrollTo({ top: 0 });
  trendingGenre = "";
  await ensureTrendingGenres();
  renderTrendingGenres();
  loadTrending(true);
}
function hideTrending() {
  content.classList.remove("show-trending");
  trendingView.classList.remove("active");
}

trendingMoreLink.addEventListener("click", (e) => { e.preventDefault(); showTrending(); });
document.getElementById("trendingBack").addEventListener("click", hideTrending);
trendingGenres.addEventListener("click", (e) => {
  const chip = e.target.closest(".genre-chip");
  if (!chip) return;
  trendingGenre = chip.dataset.id;
  renderTrendingGenres();
  loadTrending(true);
});
trendingGrid.addEventListener("click", (e) => {
  if (e.target.closest("#trendingMoreBtn")) return loadTrending(false);
  const card = e.target.closest(".movie-card");
  if (card) openDetails(card.dataset.id, card.dataset.type);
});
navLinks.forEach((link) => link.addEventListener("click", hideTrending));
