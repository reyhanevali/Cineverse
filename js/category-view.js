// ===== CATEGORY-VIEW =====

const categoriesView = document.getElementById("categoriesView");
const categoriesGrid = document.getElementById("categoriesGrid");
const categoriesGenres = document.getElementById("categoriesGenres");
const categoriesMoreLink = document.getElementById("categoriesMore");

let categoriesGenre = "";
let categoriesPage = 1;
let categoriesRequestId = 0;
const updateCategoriesArrows = bindArrows(
  categoriesGenres,
  document.getElementById("cgPrev"),
  document.getElementById("cgNext")
);

function renderCategoriesGenres() {
  categoriesGenres.innerHTML = chipsHTML([{ id: "", name: "All" }, ...allGenres], categoriesGenre);
  updateCategoriesArrows();
  categoriesGenres.querySelector(".active")?.scrollIntoView({ inline: "center", block: "nearest" });
}

async function loadCategories(reset = false) {
  const requestId = ++categoriesRequestId;
  if (reset) {
    categoriesPage = 1;
    categoriesGrid.innerHTML = `<p class="grid-message">Loading...</p>`;
  }
  const params = { sort_by: "popularity.desc", include_adult: false, page: categoriesPage };
  if (categoriesGenre) params.with_genres = categoriesGenre;

  try {
    const data = await tmdb("/discover/movie", params);
    if (requestId !== categoriesRequestId) return;
    categoriesGrid.querySelector(".more-cell")?.remove();
    if (reset && !data.results.length) {
      categoriesGrid.innerHTML = `<p class="grid-message">No movies found.</p>`;
      return;
    }
    const html = data.results.map(createMovieCard).join("");
    if (reset) categoriesGrid.innerHTML = html;
    else categoriesGrid.insertAdjacentHTML("beforeend", html);
    if (categoriesPage < data.total_pages) {
      categoriesGrid.insertAdjacentHTML("beforeend", moreCellHTML("categoriesMoreBtn"));
    }
    categoriesPage++;
  } catch (error) {
    if (requestId !== categoriesRequestId) return;
    console.error(error);
    if (reset) categoriesGrid.innerHTML = `<p class="grid-message">Couldn't load movies.</p>`;
  }
}

function showCategories() {
  categoriesGenre = genreList.querySelector(".active")?.dataset.id || "";
  content.classList.add("show-categories");
  categoriesView.classList.add("active");
  content.scrollTo({ top: 0 });
  renderCategoriesGenres();
  loadCategories(true);
}
function hideCategories() {
  content.classList.remove("show-categories");
  categoriesView.classList.remove("active");
}

categoriesMoreLink.addEventListener("click", (e) => { e.preventDefault(); showCategories(); });
document.getElementById("categoriesBack").addEventListener("click", hideCategories);
categoriesGenres.addEventListener("click", (e) => {
  const chip = e.target.closest(".genre-chip");
  if (!chip) return;
  categoriesGenre = chip.dataset.id;
  renderCategoriesGenres();
  loadCategories(true);
});
categoriesGrid.addEventListener("click", (e) => {
  if (e.target.closest("#categoriesMoreBtn")) return loadCategories(false);
  const card = e.target.closest(".movie-card");
  if (card) openDetails(card.dataset.id, card.dataset.type);
});
navLinks.forEach((link) => link.addEventListener("click", hideCategories));
