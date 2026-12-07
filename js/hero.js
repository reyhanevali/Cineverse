// ===== HERO =====
let heroMovies = [];
let heroIndex = 0;
let heroAutoplay;
let heroSwapTimer;

function renderHero(index) {
  const movie = heroMovies[index];
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "—";

  heroBg.style.backgroundImage = `url(${BACKDROP_URL}${movie.backdrop_path})`;
  heroTitle.textContent = movie.title;
  heroDesc.textContent = movie.overview;
  heroMeta.innerHTML = `<span>${year}</span><span>•</span><span>★ ${rating}</span>`;

  heroPoster.src = `${IMG_URL}${movie.poster_path}`;
  heroPoster.alt = movie.title;

  [...heroDots.children].forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
}

function showHero(index) {
  heroIndex = (index + heroMovies.length) % heroMovies.length;

  heroSlider.classList.add("is-changing");
  clearTimeout(heroSwapTimer);
  heroSwapTimer = setTimeout(() => {
    renderHero(heroIndex);
    heroSlider.classList.remove("is-changing");
  }, 350);
}

function startHeroAutoplay() {
  stopHeroAutoplay();
  heroAutoplay = setInterval(() => showHero(heroIndex + 1), 6000);
}

function stopHeroAutoplay() {
  clearInterval(heroAutoplay);
}

async function loadHero() {
  try {
    const data = await tmdb("/movie/now_playing", { page: 1 });

    heroMovies = data.results
      .filter((m) => m.backdrop_path && m.poster_path && m.overview)
      .sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""))
      .slice(0, 6);

    if (heroMovies.length === 0) return;

    heroDots.innerHTML = heroMovies
      .map((_, i) => `<button class="hero-dot" data-index="${i}" aria-label="Slide ${i + 1}"></button>`)
      .join("");

    renderHero(0);
    startHeroAutoplay();
  } catch (error) {
    console.error(error);
    heroTitle.textContent = "CINVERSE";
  }
}

heroDots.addEventListener("click", (e) => {
  const dot = e.target.closest(".hero-dot");
  if (!dot) return;
  showHero(Number(dot.dataset.index));
  startHeroAutoplay();
});

document.getElementById("heroPrev").addEventListener("click", () => {
  showHero(heroIndex - 1);
  startHeroAutoplay();
});

document.getElementById("heroNext").addEventListener("click", () => {
  showHero(heroIndex + 1);
  startHeroAutoplay();
});

heroSlider.addEventListener("mouseenter", stopHeroAutoplay);
heroSlider.addEventListener("mouseleave", () => {
  if (heroMovies.length) startHeroAutoplay();
});
