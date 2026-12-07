// ===== SURPRISE =====
const randomBtn = document.getElementById("randomBtn");
const randomResult = document.getElementById("randomResult");
const surpriseIntro = document.getElementById("surpriseIntro");
const bubbles = document.getElementById("bubbles");

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const rand = (min, max) => min + Math.random() * (max - min);

let surpriseBusy = false;
let currentMovieId = null;

function spinReel(pool, winner) {
  const CARD = 160, GAP = 14, WIN = 26;
  const others = pool.filter((m) => m.id !== winner.id);
  const strip = Array.from({ length: WIN + 6 }, (_, i) =>
    i === WIN ? winner : others[Math.floor(Math.random() * others.length)]
  );
  bubbles.innerHTML = `<div class="reel-line"></div><div class="reel-track" id="reelTrack">${strip
    .map((m, i) => `<div class="reel-card${i === WIN ? " is-winner" : ""}"><img src="https://image.tmdb.org/t/p/w185${m.poster_path}" alt="" /></div>`)
    .join("")}</div>`;
  const track = document.getElementById("reelTrack");
  const W = bubbles.clientWidth;
  track.style.transform = `translateX(${W}px)`;
  track.getBoundingClientRect();
  track.style.transition = "transform 4s cubic-bezier(0.15, 0.7, 0.1, 1)";
  track.style.transform = `translateX(${-(WIN * (CARD + GAP) + CARD / 2 - W / 2)}px)`;
  return wait(4200).then(() => {
    track.classList.add("is-done");
    return wait(1100);
  });
}

function showRandomMovie(movie) {
  const year = movie.release_date ? movie.release_date.slice(0, 4) : "—";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "—";
  const title = escapeHTML(movie.title);
  currentMovieId = movie.id;

  randomResult.innerHTML = `
    <div class="random-card">
      <div class="random-info">
        <p class="eyebrow">TONIGHT'S PICK</p>
        <h3 class="random-title">${title}</h3>
        <div class="movie-meta random-meta"><span>${year}</span><span>•</span><span>★ ${rating}</span></div>
        <p class="random-overview">${escapeHTML(movie.overview)}</p>
      </div>
      <div class="random-poster">
        <img src="${IMG_URL}${movie.poster_path}" alt="${title}" />
      </div>
    </div>
    <div class="random-actions">
      <button class="btn btn-secondary" id="retryBtn" type="button">Try again</button>
      <button class="btn btn-primary" id="viewBtn" type="button">View this movie</button>
    </div>
  `;
}

async function surpriseMe() {
  if (surpriseBusy) return;
  surpriseBusy = true;

  surpriseIntro.classList.add("is-hidden");
  randomResult.innerHTML = "";
  bubbles.classList.remove("is-leaving");

  try {
    const pages = [Math.ceil(rand(0, 10)), Math.ceil(rand(10, 20))];
    const responses = await Promise.all(
      pages.map((page) =>
        tmdb("/discover/movie", {
          sort_by: "popularity.desc",
          include_adult: false,
          "vote_count.gte": 200,
          page,
        })
      )
    );

    const pool = responses
      .flatMap((r) => r.results)
      .filter((m) => m.poster_path && m.overview);
    if (!pool.length) throw new Error("Empty result");

    const movie = pool[Math.floor(Math.random() * pool.length)];
    await spinReel(pool, movie);
    bubbles.classList.add("is-leaving");
    await wait(500);
    bubbles.innerHTML = "";

    showRandomMovie(movie);
  } catch (error) {
    console.error(error);
    bubbles.innerHTML = "";
    surpriseIntro.classList.remove("is-hidden");
    randomResult.innerHTML = `<p class="search-message">Couldn't pick a movie. Please try again.</p>`;
  } finally {
    surpriseBusy = false;
  }
}

randomBtn.addEventListener("click", surpriseMe);

randomResult.addEventListener("click", (e) => {
  if (e.target.closest("#retryBtn")) surpriseMe();
  if (e.target.closest("#viewBtn") && currentMovieId) {
    openDetails(currentMovieId, "movie");
  }
});
