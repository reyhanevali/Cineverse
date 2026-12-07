// ===== PROFILE =====
const profileView = document.getElementById("profileSection");
const profileList = document.getElementById("profileList");
const authBtn = document.getElementById("authBtn");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const clearRecentBtn = document.getElementById("clearRecent");
const seeAllBtn = document.getElementById("seeAll");

const PREVIEW_COUNT = 6;
let profileTab = "watch";
let profileExpanded = false;

const PROFILE_DATA = {
  watch: { get: () => lsGet("watchlist"), empty: "Your watchlist is empty." },
  favs: { get: () => getFavorites(), empty: "No favorites yet." },
  recent: { get: () => lsGet("recent"), empty: "Nothing viewed recently." },
};

const isLoggedIn = () => localStorage.getItem("loggedIn") !== "false";

function renderAuth() {
  const on = isLoggedIn();
  authBtn.textContent = on ? "Sign out" : "Log in";
  profileName.textContent = on ? "reyhaneh" : "Guest";
  profileEmail.textContent = on ? "reyhaneh@example.com" : "Please log in";
}

function renderProfile() {
  renderAuth();

  const { get, empty } = PROFILE_DATA[profileTab];
  const items = get();
  const shown = profileExpanded ? items : items.slice(0, PREVIEW_COUNT);

  profileList.classList.toggle("is-grid", profileExpanded);
  profileList.innerHTML = shown.length
    ? shown.map(createMovieCard).join("")
    : `<p class="grid-message">${empty}</p>`;

  seeAllBtn.classList.toggle("is-hidden", items.length <= PREVIEW_COUNT);
  seeAllBtn.textContent = profileExpanded ? "Show less" : "See all";

  clearRecentBtn.classList.toggle("is-hidden", profileTab !== "recent" || !items.length);
}

function showProfile() {
  hideMovies();
  hideSeries();
  content.classList.add("show-profile");
  profileView.classList.add("active");
  renderProfile();
  content.scrollTo({ top: 0 });
}
function hideProfile() {
  content.classList.remove("show-profile");
  profileView.classList.remove("active");
}

document.getElementById("profileLink").addEventListener("click", (e) => {
  e.preventDefault();
  showProfile();
});
document.getElementById("profileBack").addEventListener("click", hideProfile);

document.querySelector(".profile-tabs").addEventListener("click", (e) => {
  const tab = e.target.closest(".profile-tab");
  if (!tab) return;
  profileTab = tab.dataset.tab;
  profileExpanded = false;
  document
    .querySelectorAll(".profile-tab")
    .forEach((t) => t.classList.toggle("active", t === tab));
  renderProfile();
});

seeAllBtn.addEventListener("click", () => {
  profileExpanded = !profileExpanded;
  renderProfile();
});

authBtn.addEventListener("click", () => {
  localStorage.setItem("loggedIn", isLoggedIn() ? "false" : "true");
  renderAuth();
});

clearRecentBtn.addEventListener("click", () => {
  lsSet("recent", []);
  renderProfile();
});

profileView.addEventListener("click", (e) => {
  const card = e.target.closest(".movie-card");
  if (card) openDetails(card.dataset.id, card.dataset.type);
});

navLinks.forEach((link) => {
  if (link.id !== "profileLink") link.addEventListener("click", hideProfile);
});
