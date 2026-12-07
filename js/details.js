// ===== DETAILS =====
const details = document.getElementById("details");
const detailsInner = document.getElementById("detailsInner");
let detailsRequestId = 0;

function closeDetails() {
  details.classList.remove("open");
  detailsRequestId++;
  clearInterval(detailsGalleryTimer);
  setTimeout(() => {
    if (!details.classList.contains("open")) detailsInner.innerHTML = "";
  }, 400);
}

function personBox(label, p) {
  if (!p) return "";
  const img = p.profile_path
    ? `<img src="https://image.tmdb.org/t/p/w185${p.profile_path}" alt="" />`
    : "";
  return `
    <h5 class="d-label">${label}</h5>
    <div class="d-person">
      ${img}
      <span>${escapeHTML(p.name)}</span>
    </div>`;
}

let currentDetailsMovie = null;

function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites") || "[]");
}
function isFavorite(id) {
  return getFavorites().some((f) => f.id === id);
}
function toggleFavorite(movie) {
  let favs = getFavorites();
  if (isFavorite(movie.id)) {
    favs = favs.filter((f) => f.id !== movie.id);
  } else {
    favs.push({
      id: movie.id,
      title: movie.title,
      poster_path: movie.poster_path,
      release_date: movie.release_date,
      vote_average: movie.vote_average,
      kind: movie.kind || "movie",
    });
  }
  localStorage.setItem("favorites", JSON.stringify(favs));
}
function favBtnHTML(id) {
  return isFavorite(id)
    ? `<i class="fa-solid fa-heart"></i> In Favorites`
    : `<i class="fa-regular fa-heart"></i> Add to Favorites`;
}

let detailsGalleryTimer;

async function openDetails(id, kind = "movie") {
  const requestId = ++detailsRequestId;
  details.classList.add("open");
  detailsInner.innerHTML = `<p class="grid-message">Loading...</p>`;

  try {
    const m = await tmdb(`/${kind}/${id}`, {
      append_to_response: "credits,videos,images,similar",
      include_image_language: "en,null",
      include_video_language: "en,null",
    });

    if (requestId !== detailsRequestId) return;

    if (kind === "tv") {
      m.title = m.name;
      m.release_date = m.first_air_date;
      m.runtime = m.episode_run_time?.[0];
      m.kind = "tv";
    }
    currentDetailsMovie = m;
    addRecent(m);

    clearInterval(detailsGalleryTimer);

    // تریلر
    const vids = m.videos?.results || [];
    const trailer =
      vids.find((v) => v.site === "YouTube" && v.type === "Trailer") ||
      vids.find((v) => v.site === "YouTube");
    const trailerHTML = trailer
      ? `<h5 class="d-label">Trailer</h5>
         <div class="d-trailer">
           <iframe src="https://www.youtube.com/embed/${trailer.key}"
             allowfullscreen loading="lazy"></iframe>
         </div>`
      : "";

    // گالری شات‌ها
    const shots = (m.images?.backdrops || []).slice(0, 10);
    const galleryHTML = shots.length
      ? `<h5 class="d-label">Gallery</h5>
         <div class="d-gallery" id="dGallery">
           ${shots
        .map((s) => `<img src="https://image.tmdb.org/t/p/w500${s.file_path}" alt="" loading="lazy" />`)
        .join("")}
         </div>`
      : "";

    // مشابه‌ها
    const similar = (m.similar?.results || [])
      .filter((s) => s.poster_path)
      .slice(0, 10)
      .map((s) => (kind === "tv" ? normalizeTV(s) : s));
    const similarHTML = similar.length
      ? `<h5 class="d-label">Similar ${kind === "tv" ? "Series" : "Movies"}</h5>
         <div class="d-similar">${similar.map(createMovieCard).join("")}</div>`
      : "";

    const crew = m.credits.crew;
    const director =
      kind === "tv" ? m.created_by?.[0] : crew.find((c) => c.job === "Director");
    const producer = crew.find((c) => c.job === "Producer");
    const chips = (arr) =>
      arr.map((x) => `<span class="d-chip">${escapeHTML(x)}</span>`).join("");

    const cast = m.credits.cast.slice(0, 4);
    const castHTML = cast.length
      ? `<h5 class="d-label">Cast</h5>
         <div class="d-cast">
           ${cast
        .map(
          (a) => `
             <div class="d-actor">
               ${a.profile_path
              ? `<img src="https://image.tmdb.org/t/p/w185${a.profile_path}" alt="" />`
              : `<div class="d-actor-ph"></div>`
            }
               <span>${escapeHTML(a.name)}</span>
               <small>${escapeHTML(a.character || "")}</small>
             </div>`
        )
        .join("")}
         </div>`
      : "";

    detailsInner.innerHTML = `
      <button class="d-close" id="detailsClose" aria-label="Close">×</button>
      <div class="d-poster">
        <img src="${m.poster_path ? IMG_URL + m.poster_path : ""}" alt="${escapeHTML(m.title)}" />
      </div>
      <h3 class="d-title">${escapeHTML(m.title)}</h3>
      <div class="d-actions">
  <button class="d-fav ${isFavorite(m.id) ? "is-fav" : ""}" id="detailsFav" type="button">
    ${favBtnHTML(m.id)}
  </button>
  <button class="d-fav d-watch ${inWatchlist(m.id, m.kind || "movie") ? "is-watch" : ""}" id="detailsWatch" type="button">
    ${watchBtnHTML(m.id, m.kind || "movie")}
  </button>
</div>
      <h5 class="d-label">Released Year</h5>
      <p>${m.release_date ? m.release_date.slice(0, 4) : "—"}
         ${m.runtime ? " · " + m.runtime + " min" : ""}</p>

      <h5 class="d-label">Overview</h5>
      <p class="d-overview">${escapeHTML(m.overview || "—")}</p>

      <h5 class="d-label">Available Languages</h5>
      <div class="d-chips">${chips(m.spoken_languages.map((l) => l.english_name))}</div>

      <h5 class="d-label">Ratings</h5>
      <div class="d-rating">
        <strong>★ ${m.vote_average.toFixed(1)}</strong>/10
        <small>(${m.vote_count} votes)</small>
      </div>

      <h5 class="d-label">Genres</h5>
      <div class="d-chips">${chips(m.genres.map((g) => g.name))}</div>

      ${trailerHTML}
      ${galleryHTML}

      ${personBox(kind === "tv" ? "Creator" : "Director", director)}
      ${personBox("Producer", producer)}
      ${castHTML}
      ${similarHTML}
    `;

    // اسلاید خودکار گالری
    const g = document.getElementById("dGallery");
    if (g && shots.length > 1) {
      detailsGalleryTimer = setInterval(() => {
        const atEnd = g.scrollLeft + g.clientWidth >= g.scrollWidth - 5;
        g.scrollTo({ left: atEnd ? 0 : g.scrollLeft + g.clientWidth, behavior: "smooth" });
      }, 3000);
    }
  } catch (error) {
    if (requestId !== detailsRequestId) return;
    console.error(error);
    detailsInner.innerHTML = `<p class="grid-message">Couldn't load details.</p>`;
  }
}

[movieGrid, genreGrid].forEach((grid) =>
  grid.addEventListener("click", (e) => {
    const card = e.target.closest(".movie-card");
    if (card) openDetails(card.dataset.id, card.dataset.type);
  })
);

detailsInner.addEventListener("click", (e) => {
  if (e.target.closest("#detailsClose")) closeDetails();
  const simCard = e.target.closest(".d-similar .movie-card");
  if (simCard) {
    openDetails(simCard.dataset.id, simCard.dataset.type);
    detailsInner.scrollTo({ top: 0, behavior: "smooth" });
  }

  const favBtn = e.target.closest("#detailsFav");
  if (favBtn && currentDetailsMovie) {
    toggleFavorite(currentDetailsMovie);
    favBtn.innerHTML = favBtnHTML(currentDetailsMovie.id);
    favBtn.classList.toggle("is-fav", isFavorite(currentDetailsMovie.id));
    if (profileView.classList.contains("active")) renderProfile();
  }
  const watchBtn = e.target.closest("#detailsWatch");
  if (watchBtn && currentDetailsMovie) {
    const k = currentDetailsMovie.kind || "movie";
    toggleWatchlist(currentDetailsMovie);
    watchBtn.innerHTML = watchBtnHTML(currentDetailsMovie.id, k);
    watchBtn.classList.toggle("is-watch", inWatchlist(currentDetailsMovie.id, k));
    if (profileView.classList.contains("active")) renderProfile();
  }
});

searchResults.addEventListener("click", (e) => {
  const item = e.target.closest(".search-item");
  if (!item) return;
  closeSearchOverlay();
  openDetails(item.dataset.id, item.dataset.type);
});
